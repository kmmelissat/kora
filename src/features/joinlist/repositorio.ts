import type { SupabaseClient } from "@supabase/supabase-js";
import { descuentoJoinlistValido, type DescuentoJoinlist } from "@/domain";
import type { Database } from "@/lib/supabase/database.types";

type Cliente = SupabaseClient<Database>;

/** El código del enlace: dos uuid sin guiones (ver supabase/joinlist.sql). */
export const esTokenJoinlist = (t: string): boolean => /^[0-9a-f]{64}$/.test(t);

const comoDescuento = (tipo: string | null, valor: number | null, meses: number | null): DescuentoJoinlist | null => {
  if ((tipo !== "porcentaje" && tipo !== "monto") || valor === null) return null;
  const d: DescuentoJoinlist = { tipo, valor: Number(valor), meses };
  return descuentoJoinlistValido(d) ? d : null;
};

export type ResultadoUnirse = "ok" | "datos_invalidos" | "demasiados_intentos" | "error";

/** Apunta a alguien. Debe llamarse con el cliente de servicio: la base no deja que el navegador invente la huella. */
export async function unirseAJoinlist(
  supabase: Cliente,
  datos: { nombre: string; correo: string; whatsapp: string; negocio: string; huella: string },
): Promise<ResultadoUnirse> {
  const { data, error } = await supabase.rpc("unirse_joinlist", {
    p_nombre: datos.nombre,
    p_correo: datos.correo,
    p_whatsapp: datos.whatsapp,
    p_negocio: datos.negocio,
    p_huella: datos.huella,
  });
  if (error) return "error";
  // "ya_estaba" se cuenta como listo: no se le dice a nadie quién está en la lista
  if (data === "ok" || data === "ya_estaba") return "ok";
  return data === "datos_invalidos" || data === "demasiados_intentos" ? data : "error";
}

export type PersonaJoinlist = {
  id: string;
  nombre: string;
  correo: string;
  whatsapp: string | null;
  negocio: string | null;
  creada: Date;
  descuento: DescuentoJoinlist | null;
  token: string | null;
  vence: Date | null;
  /** Enlace creado y todavía sin usar ni vencer. */
  invitada: boolean;
  /** Reclamó su lugar con una cuenta. */
  conCuenta: boolean;
};

/** La lista completa, solo la admin. null si todavía falta su SQL o no tiene permiso. */
export async function listarJoinlist(supabase: Cliente): Promise<PersonaJoinlist[] | null> {
  const { data, error } = await supabase.rpc("admin_joinlist");
  if (error) return null;
  const ahora = Date.now();
  return data.map((p) => {
    const vence = p.vence_en ? new Date(p.vence_en) : null;
    return {
      id: p.id,
      nombre: p.nombre,
      correo: p.correo,
      whatsapp: p.whatsapp,
      negocio: p.negocio,
      creada: new Date(p.creada_en),
      descuento: comoDescuento(p.descuento_tipo, p.descuento_valor, p.descuento_meses),
      token: p.token,
      vence,
      invitada: p.token !== null && p.usada_en === null && vence !== null && vence.getTime() > ahora,
      conCuenta: p.usada_en !== null,
    };
  });
}

/** Crea (o renueva) el enlace de una persona, con su descuento si lo hay. Devuelve el código, o null si la base lo rechazó. */
export async function invitarDeJoinlist(supabase: Cliente, id: string, descuento: DescuentoJoinlist | null, dias = 14): Promise<string | null> {
  if (descuento && !descuentoJoinlistValido(descuento)) return null;
  const { data, error } = await supabase.rpc("admin_joinlist_invitar", {
    p_id: id,
    p_tipo: descuento?.tipo ?? "",
    p_valor: descuento?.valor ?? 0,
    p_meses: descuento?.meses ?? 0,
    p_dias: dias,
  });
  return error ? null : data;
}

export async function quitarDeJoinlist(supabase: Cliente, id: string): Promise<boolean> {
  const { error } = await supabase.rpc("admin_joinlist_quitar", { p_id: id });
  return !error;
}

export type InvitacionJoinlist = { nombre: string; descuento: DescuentoJoinlist | null };

/** Lo que ve quien abre su enlace. Null si no existe, ya se usó o venció. */
export async function verInvitacionJoinlist(supabase: Cliente, token: string): Promise<InvitacionJoinlist | null> {
  const { data, error } = await supabase.rpc("joinlist_publica", { p_token: token });
  if (error) throw error;
  const i = data[0];
  return i ? { nombre: i.nombre, descuento: comoDescuento(i.descuento_tipo, i.descuento_valor, i.descuento_meses) } : null;
}

export async function reclamarJoinlist(supabase: Cliente, token: string): Promise<"ok" | "invalida" | "error"> {
  const { data, error } = await supabase.rpc("reclamar_joinlist", { p_token: token });
  if (error) return "error";
  return data === "ok" || data === "invalida" ? data : "error";
}

/** El descuento guardado en la cuenta con sesión (para cuando haya cobro de planes). */
export async function miDescuentoJoinlist(supabase: Cliente): Promise<(DescuentoJoinlist & { desde: Date }) | null> {
  const { data, error } = await supabase.rpc("mi_descuento_joinlist");
  if (error) return null;
  const f = data[0];
  const d = f ? comoDescuento(f.descuento_tipo, f.descuento_valor, f.descuento_meses) : null;
  return d && f ? { ...d, desde: new Date(f.desde) } : null;
}
