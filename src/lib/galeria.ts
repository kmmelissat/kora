import type { SupabaseClient } from "@supabase/supabase-js";

// Mi galería: las fotos que sube el negocio, registradas en la tabla `galeria` (supabase/galeria.sql). Si todavía no se
// corrió ese SQL, la tabla no existe: subir sigue funcionando, pero la galería avisa que falta (`SIN_TABLA`).
// La tabla se pide por nombre porque no está en los tipos generados.

/** El error con que falla listar cuando todavía no se corrió galeria.sql */
export const SIN_TABLA = "galeria_sin_tabla";

export type FotoDeGaleria = { ruta: string; creado: string };

const sinTabla = (code?: string) => code === "42P01" || code === "PGRST205";

/** Cuántas fotos puede guardar un negocio en su galería: es lo que cuida el espacio de almacenamiento. */
export const MAXIMO_GALERIA = 200;

/** Una foto recién subida puede estar en un formulario sin guardar: no se borra por «sin uso» hasta que pasen estas horas. */
const HORAS_DE_GRACIA = 24;

/** Cuántas fotos hay en la galería (null si todavía no existe la tabla, y entonces no hay tope). */
export async function contarGaleria(supabase: SupabaseClient, negocioId: string): Promise<number | null> {
  const { count, error } = await supabase.from("galeria").select("ruta", { count: "exact", head: true }).eq("negocio_id", negocioId);
  return error ? null : (count ?? 0);
}

/** Anota las fotos recién subidas. No falla: si no se pudo, la foto igual se usa donde se subió. */
export async function registrarEnGaleria(supabase: SupabaseClient, negocioId: string, rutas: string[]): Promise<void> {
  if (!rutas.length) return;
  await supabase
    .from("galeria")
    .upsert(rutas.map((ruta) => ({ negocio_id: negocioId, ruta })), { onConflict: "negocio_id,ruta", ignoreDuplicates: true });
}

/** Las fotos de la galería, las más nuevas primero. */
export async function listarGaleria(supabase: SupabaseClient, negocioId: string, limite = 500): Promise<FotoDeGaleria[]> {
  const { data, error } = await supabase
    .from("galeria")
    .select("ruta, creado_en")
    .eq("negocio_id", negocioId)
    .order("creado_en", { ascending: false })
    .limit(limite);
  if (error) {
    if (sinTabla(error.code)) throw new Error(SIN_TABLA);
    throw error;
  }
  return (data ?? []).map((f: { ruta: string; creado_en: string }) => ({ ruta: f.ruta, creado: f.creado_en }));
}

/** Cuántos productos (o variantes) usa cada ruta. */
export async function usosDeFotos(supabase: SupabaseClient, negocioId: string): Promise<Map<string, number>> {
  const { data } = await supabase.from("producto").select("fotos").eq("negocio_id", negocioId);
  const usos = new Map<string, number>();
  for (const p of (data ?? []) as { fotos: string[] | null }[]) for (const r of new Set(p.fotos ?? [])) usos.set(r, (usos.get(r) ?? 0) + 1);
  return usos;
}

/** Saca la foto de la galería y borra el archivo. Falso si algún producto la usa o no se pudo. */
export async function borrarDeGaleria(supabase: SupabaseClient, negocioId: string, ruta: string): Promise<boolean> {
  if ((await usosDeFotos(supabase, negocioId)).get(ruta)) return false;
  const { error } = await supabase.from("galeria").delete().eq("negocio_id", negocioId).eq("ruta", ruta);
  if (error) return false;
  await supabase.storage.from("productos").remove([ruta]);
  return true;
}

/**
 * Cambia una foto por otra (la misma ya recortada): los productos que usaban `vieja` pasan a usar `nueva` y `vieja` se borra de
 * la galería y del bucket. Si algún producto no se puede actualizar, no se borra nada y devuelve falso.
 */
export async function reemplazarFoto(supabase: SupabaseClient, negocioId: string, vieja: string, nueva: string): Promise<boolean> {
  const { data, error } = await supabase.from("producto").select("id, fotos").eq("negocio_id", negocioId).contains("fotos", [vieja]);
  if (error) return false;
  for (const p of (data ?? []) as { id: string; fotos: string[] }[]) {
    const fotos = p.fotos.map((r) => (r === vieja ? nueva : r));
    const { error: e } = await supabase.from("producto").update({ fotos }).eq("id", p.id);
    if (e) return false;
  }
  await supabase.from("galeria").delete().eq("negocio_id", negocioId).eq("ruta", vieja);
  await supabase.storage.from("productos").remove([vieja]);
  return true;
}

/**
 * Las fotos de la galería que ningún producto usa y se pueden borrar sin riesgo: sin uso, no protegidas (las que están en la
 * pantalla ahora) y con más de un día. Se calcula contra la base, no contra lo que se ve.
 */
export async function fotosSinUso(supabase: SupabaseClient, negocioId: string, protegidas: readonly string[] = []): Promise<string[]> {
  const [fotos, usos] = await Promise.all([listarGaleria(supabase, negocioId, 1000), usosDeFotos(supabase, negocioId)]);
  const limite = Date.now() - HORAS_DE_GRACIA * 3_600_000;
  return fotos.filter((f) => !usos.get(f.ruta) && !protegidas.includes(f.ruta) && new Date(f.creado).getTime() < limite).map((f) => f.ruta);
}

/** Saca esas fotos de la galería y borra sus archivos, de a 100. Devuelve cuántas se borraron. */
export async function borrarFotos(supabase: SupabaseClient, negocioId: string, rutas: readonly string[]): Promise<number> {
  let borradas = 0;
  for (let i = 0; i < rutas.length; i += 100) {
    const tanda = rutas.slice(i, i + 100);
    const { error } = await supabase.from("galeria").delete().eq("negocio_id", negocioId).in("ruta", tanda);
    if (error) break;
    await supabase.storage.from("productos").remove(tanda);
    borradas += tanda.length;
  }
  return borradas;
}
