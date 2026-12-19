-- Joinlist: la lista de quienes quieren entrar a Kora, que después pasan a ser cuentas con un descuento posible.
--
-- Flujo:
--   1. Alguien se apunta desde la landing (nombre, correo, WhatsApp opcional, qué vende). Lo llama el servidor con la
--      clave de servicio (como apartar o reseñar): la huella del IP limita los intentos.
--   2. La admin de Kora ve la lista en /admin y, a quien quiera, la invita: se le fija un descuento (porcentaje o monto,
--      por unos meses o sin fin) y se genera un enlace privado /lista/<token>.
--   3. La persona abre el enlace, entra con Google o con su correo y reclama su lugar: la fila queda atada a su cuenta
--      (usada_por) y de ahí sigue a /crear-negocio. El descuento queda guardado para cuando haya cobro de planes.
--
-- Sin políticas: la tabla solo se toca con las funciones de abajo. Correr después de destacados.sql (usa es_admin()) y
-- vitrina.sql (usa intento_publico). Se puede correr de nuevo.

create table if not exists public.joinlist (
  id uuid primary key default gen_random_uuid(),
  nombre text not null check (char_length(nombre) between 1 and 80),
  correo text not null check (char_length(correo) between 5 and 120),
  whatsapp text check (whatsapp is null or char_length(whatsapp) <= 20),
  -- Qué vende, con sus palabras
  negocio text check (negocio is null or char_length(negocio) <= 200),
  creada_en timestamptz not null default now(),
  -- El descuento que se le ofrece al invitarla. valor: porcentaje (1-100) o dólares, según el tipo.
  descuento_tipo text check (descuento_tipo in ('porcentaje', 'monto')),
  descuento_valor numeric(10, 2) check (descuento_valor > 0),
  -- Cuántos meses dura; null = mientras tenga la cuenta
  descuento_meses int check (descuento_meses > 0),
  -- El enlace de invitación (dos uuid pegados, como en equipo.sql)
  token text unique,
  invitada_en timestamptz,
  vence_en timestamptz,
  -- Cuando reclama el enlace con su cuenta
  usada_por uuid references auth.users(id) on delete set null,
  usada_en timestamptz,
  constraint joinlist_descuento_completo check ((descuento_tipo is null) = (descuento_valor is null)),
  constraint joinlist_porcentaje_valido check (descuento_tipo is distinct from 'porcentaje' or descuento_valor <= 100)
);
create unique index if not exists joinlist_correo_unico on public.joinlist (lower(correo));
alter table public.joinlist enable row level security;

-- Apuntarse. La llama solo el servidor (con la huella del IP). Devuelve 'ok', 'ya_estaba', 'datos_invalidos' o
-- 'demasiados_intentos'. 'ya_estaba' no revela nada más: se muestra igual que 'ok'.
create or replace function public.unirse_joinlist(
  p_nombre text,
  p_correo text,
  p_whatsapp text,
  p_negocio text,
  p_huella text
)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_nombre text := nullif(trim(p_nombre), '');
  v_correo text := lower(nullif(trim(p_correo), ''));
  v_filas int;
begin
  if p_huella is null or char_length(p_huella) < 8 then
    return 'datos_invalidos';
  end if;

  delete from public.intento_publico where creado_en < now() - interval '1 day';
  if (select count(*) from public.intento_publico
      where huella = p_huella and creado_en > now() - interval '1 hour') >= 5 then
    return 'demasiados_intentos';
  end if;
  insert into public.intento_publico (huella) values (p_huella);

  if v_nombre is null or char_length(v_nombre) > 80
     or v_correo is null or v_correo !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_correo) > 120 then
    return 'datos_invalidos';
  end if;

  insert into public.joinlist (nombre, correo, whatsapp, negocio)
  values (v_nombre, v_correo, nullif(trim(p_whatsapp), ''), nullif(left(trim(p_negocio), 200), ''))
  on conflict (lower(correo)) do nothing;
  get diagnostics v_filas = row_count;
  return case when v_filas = 1 then 'ok' else 'ya_estaba' end;
end;
$$;

-- La lista completa, solo para la admin.
create or replace function public.admin_joinlist()
returns table (
  id uuid,
  nombre text,
  correo text,
  whatsapp text,
  negocio text,
  creada_en timestamptz,
  descuento_tipo text,
  descuento_valor numeric,
  descuento_meses int,
  token text,
  invitada_en timestamptz,
  vence_en timestamptz,
  usada_en timestamptz
)
language plpgsql stable security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;
  return query
    select j.id, j.nombre, j.correo, j.whatsapp, j.negocio, j.creada_en, j.descuento_tipo, j.descuento_valor,
           j.descuento_meses, j.token, j.invitada_en, j.vence_en, j.usada_en
    from public.joinlist j
    order by (j.usada_en is not null), j.creada_en desc;
end;
$$;

-- Invita a alguien: fija su descuento (opcional) y crea un enlace nuevo. Si ya tenía uno sin usar, lo reemplaza.
-- Devuelve el token, o null si ya reclamó su cuenta.
create or replace function public.admin_joinlist_invitar(
  p_id uuid,
  p_tipo text,
  p_valor numeric,
  p_meses int,
  p_dias int default 14
)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_token text := replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', '');
  v_tipo text := nullif(p_tipo, '');
  v_filas int;
begin
  if not public.es_admin() then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;
  if v_tipo is not null and (v_tipo not in ('porcentaje', 'monto') or p_valor is null or p_valor <= 0
                             or (v_tipo = 'porcentaje' and p_valor > 100)) then
    raise exception 'Descuento no válido' using errcode = '22023';
  end if;

  update public.joinlist
  set descuento_tipo = v_tipo,
      descuento_valor = case when v_tipo is null then null else p_valor end,
      descuento_meses = case when v_tipo is null then null else nullif(p_meses, 0) end,
      token = v_token,
      invitada_en = now(),
      vence_en = now() + make_interval(days => greatest(coalesce(p_dias, 14), 1))
  where id = p_id and usada_en is null;
  get diagnostics v_filas = row_count;
  return case when v_filas = 1 then v_token else null end;
end;
$$;

create or replace function public.admin_joinlist_quitar(p_id uuid)
returns void
language plpgsql security definer
set search_path = ''
as $$
begin
  if not public.es_admin() then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;
  delete from public.joinlist where id = p_id and usada_en is null;
end;
$$;

-- Lo que ve quien abre su enlace, antes de entrar. Vacío si no existe, ya se usó o venció.
create or replace function public.joinlist_publica(p_token text)
returns table (nombre text, descuento_tipo text, descuento_valor numeric, descuento_meses int)
language sql stable security definer
set search_path = ''
as $$
  select j.nombre, j.descuento_tipo, j.descuento_valor, j.descuento_meses
  from public.joinlist j
  where j.token = p_token and j.usada_en is null and j.vence_en > now()
$$;

-- Con sesión: ata el lugar de la lista a la cuenta de quien lo reclama. 'ok' o 'invalida'.
create or replace function public.reclamar_joinlist(p_token text)
returns text
language plpgsql security definer
set search_path = ''
as $$
declare
  v_filas int;
begin
  if auth.uid() is null then
    raise exception 'Sin permiso' using errcode = '42501';
  end if;
  update public.joinlist
  set usada_por = auth.uid(), usada_en = now()
  where token = p_token and usada_en is null and vence_en > now();
  get diagnostics v_filas = row_count;
  return case when v_filas = 1 then 'ok' else 'invalida' end;
end;
$$;

-- El descuento de la cuenta con sesión, para cuando haya cobro de planes. Vacío si no vino de la joinlist o no tiene.
create or replace function public.mi_descuento_joinlist()
returns table (descuento_tipo text, descuento_valor numeric, descuento_meses int, desde timestamptz)
language sql stable security definer
set search_path = ''
as $$
  select j.descuento_tipo, j.descuento_valor, j.descuento_meses, j.usada_en
  from public.joinlist j
  where j.usada_por = auth.uid() and j.descuento_tipo is not null
$$;

-- Apuntarse solo la llama el servidor; las de la admin y las de sesión, quien tenga sesión (la base revisa es_admin()).
revoke all on function public.unirse_joinlist(text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.unirse_joinlist(text, text, text, text, text) to service_role;
revoke all on function public.admin_joinlist() from public, anon;
revoke all on function public.admin_joinlist_invitar(uuid, text, numeric, int, int) from public, anon;
revoke all on function public.admin_joinlist_quitar(uuid) from public, anon;
revoke all on function public.reclamar_joinlist(text) from public, anon;
revoke all on function public.mi_descuento_joinlist() from public, anon;
grant execute on function public.admin_joinlist() to authenticated;
grant execute on function public.admin_joinlist_invitar(uuid, text, numeric, int, int) to authenticated;
grant execute on function public.admin_joinlist_quitar(uuid) to authenticated;
grant execute on function public.reclamar_joinlist(text) to authenticated;
grant execute on function public.mi_descuento_joinlist() to authenticated;
grant execute on function public.joinlist_publica(text) to anon, authenticated;
