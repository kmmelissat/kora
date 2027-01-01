import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { esRubro } from "./arranque";
import { limpiarNombre, mismaCategoria, proponerExplorar, resolverNombres } from "./nombres";

type Cliente = SupabaseClient<Database>;

/** Una categoría del negocio: la que la persona armó y ve en inventario, en Vender y en su tienda. */
export type CategoriaPropia = {
  id: string;
  nombre: string;
  /** La categoría del catálogo de Explorar a la que está vinculada; null si no se reconoció ninguna */
  explorar: string | null;
  /** false = el vínculo con Explorar lo propuso Kora y nadie lo confirmó */
  revisada: boolean;
  orden: number;
};

const COLUMNAS = "id, nombre, explorar, revisada, orden";

/** Las categorías del negocio, en el orden que la persona les dio. */
export async function listarCategorias(supabase: Cliente, negocioId: string): Promise<CategoriaPropia[]> {
  const { data, error } = await supabase
    .from("categoria")
    .select(COLUMNAS)
    .eq("negocio_id", negocioId)
    .order("orden", { ascending: true })
    .order("nombre", { ascending: true });
  if (error) throw error;
  return data;
}

/**
 * Los ids de las categorías con esos nombres, en el mismo orden (null donde no hay nombre). Las que ya existen se reusan
 * aunque se escriban distinto («cases», «Cases»); las que no, se crean, con el vínculo a Explorar que Kora propone.
 * Con `crear: false` solo se reconocen las que ya existen y el resto queda en null.
 */
export async function resolverCategorias(
  supabase: Cliente,
  negocioId: string,
  nombres: readonly (string | null | undefined)[],
  opciones: { crear?: boolean; soloRubro?: boolean } = {},
): Promise<(string | null)[]> {
  if (!nombres.some((n) => limpiarNombre(n))) return nombres.map(() => null);
  const existentes = await listarCategorias(supabase, negocioId);
  const resueltas = resolverNombres(nombres, existentes);
  const porCrear = [...new Set(resueltas.flatMap((r) => (r.tipo === "nueva" ? [r.nombre] : [])))];

  const creadas = new Map<string, string>();
  if (porCrear.length && opciones.crear !== false) {
    const primera = existentes.reduce((m, c) => Math.max(m, c.orden), -1) + 1;
    // Lo que vende el negocio ayuda a proponer la categoría de Explorar correcta («Accesorios» de tecnología, no de ropa)
    const rubro = rubroDe(await obtenerRubro(supabase, negocioId));
    const { data, error } = await supabase
      .from("categoria")
      .insert(porCrear.map((nombre, i) => ({ negocio_id: negocioId, nombre, explorar: proponerExplorar(nombre, rubro, opciones.soloRubro), revisada: false, orden: primera + i })))
      .select("id, nombre");
    if (error) {
      // Otra pantalla la creó justo antes: se vuelve a buscar en vez de fallar
      const de_nuevo = await listarCategorias(supabase, negocioId);
      for (const nombre of porCrear) {
        const ya = de_nuevo.find((c) => mismaCategoria(c.nombre, nombre));
        if (ya) creadas.set(nombre, ya.id);
      }
    } else {
      for (const c of data) creadas.set(c.nombre, c.id);
    }
  }
  return resueltas.map((r) => (r.tipo === "existe" ? r.id : r.tipo === "nueva" ? (creadas.get(r.nombre) ?? null) : null));
}

/** Cuántos productos tiene cada categoría (las variantes de un producto cuentan una vez). */
export async function productosPorCategoria(supabase: Cliente, negocioId: string): Promise<Map<string, number>> {
  const { data, error } = await supabase
    .from("producto")
    .select("id, grupo, categoria_id")
    .eq("negocio_id", negocioId)
    .not("categoria_id", "is", null)
    .limit(5000);
  if (error) throw error;
  const vistos = new Map<string, Set<string>>();
  for (const p of data) {
    const conjunto = vistos.get(p.categoria_id!) ?? new Set<string>();
    conjunto.add(p.grupo ?? p.id);
    vistos.set(p.categoria_id!, conjunto);
  }
  return new Map([...vistos].map(([id, s]) => [id, s.size]));
}

const rubroDe = (valor: string | null) => (esRubro(valor) ? valor : null);

export type ResultadoCategoria = { ok: true } | { ok: false; error: "repetida" | "vacia" | "sin_permiso" | "desconocido" };

const falla = (code: string | undefined): ResultadoCategoria =>
  code === "42501" ? { ok: false, error: "sin_permiso" } : code === "23505" ? { ok: false, error: "repetida" } : { ok: false, error: "desconocido" };

/** Crea una categoría a mano (desde la pantalla de categorías). */
export async function crearCategoria(supabase: Cliente, negocioId: string, crudo: string): Promise<ResultadoCategoria> {
  const nombre = limpiarNombre(crudo);
  if (!nombre) return { ok: false, error: "vacia" };
  const existentes = await listarCategorias(supabase, negocioId);
  if (existentes.some((c) => mismaCategoria(c.nombre, nombre))) return { ok: false, error: "repetida" };
  const orden = existentes.reduce((m, c) => Math.max(m, c.orden), -1) + 1;
  const { error } = await supabase
    .from("categoria")
    .insert({ negocio_id: negocioId, nombre, explorar: proponerExplorar(nombre, rubroDe(await obtenerRubro(supabase, negocioId))), revisada: false, orden });
  return error ? falla(error.code) : { ok: true };
}

/** Cambia el nombre; si el nuevo se parece a otra categoría, no se deja (para eso está «Juntar»). */
export async function renombrarCategoria(supabase: Cliente, negocioId: string, id: string, crudo: string): Promise<ResultadoCategoria> {
  const nombre = limpiarNombre(crudo);
  if (!nombre) return { ok: false, error: "vacia" };
  const existentes = await listarCategorias(supabase, negocioId);
  if (existentes.some((c) => c.id !== id && mismaCategoria(c.nombre, nombre))) return { ok: false, error: "repetida" };
  const { error } = await supabase.from("categoria").update({ nombre }).eq("id", id).eq("negocio_id", negocioId);
  return error ? falla(error.code) : { ok: true };
}

/** A qué categoría de Explorar se vincula; elegirla (o dejarla en blanco) confirma el vínculo. */
export async function vincularExplorar(supabase: Cliente, negocioId: string, id: string, explorar: string | null): Promise<ResultadoCategoria> {
  const { error } = await supabase.from("categoria").update({ explorar, revisada: true }).eq("id", id).eq("negocio_id", negocioId);
  return error ? falla(error.code) : { ok: true };
}

/** Pasa los productos de una categoría a otra (o a ninguna, con `destino` null). */
export async function moverProductos(supabase: Cliente, negocioId: string, origen: string, destino: string | null): Promise<ResultadoCategoria> {
  const { error } = await supabase.from("producto").update({ categoria_id: destino }).eq("negocio_id", negocioId).eq("categoria_id", origen);
  return error ? falla(error.code) : { ok: true };
}

/** Borra la categoría; sus productos pasan a `destino` (null = quedan sin categoría). */
export async function borrarCategoria(supabase: Cliente, negocioId: string, id: string, destino: string | null): Promise<ResultadoCategoria> {
  const movidos = await moverProductos(supabase, negocioId, id, destino);
  if (!movidos.ok) return movidos;
  const { error } = await supabase.from("categoria").delete().eq("id", id).eq("negocio_id", negocioId);
  return error ? falla(error.code) : { ok: true };
}

/** Guarda el orden de las categorías: el de la lista, de arriba abajo. */
export async function ordenarCategorias(supabase: Cliente, negocioId: string, ids: readonly string[]): Promise<ResultadoCategoria> {
  const resultados = await Promise.all(ids.map((id, orden) => supabase.from("categoria").update({ orden }).eq("id", id).eq("negocio_id", negocioId)));
  const malo = resultados.find((r) => r.error);
  return malo?.error ? falla(malo.error.code) : { ok: true };
}

/** El rubro del negocio: da las categorías de arranque y, cuando abra Explorar, ayuda a agrupar. */
export async function guardarRubro(supabase: Cliente, negocioId: string, rubro: string | null): Promise<ResultadoCategoria> {
  const { error } = await supabase.from("negocio").update({ rubro }).eq("id", negocioId);
  return error ? falla(error.code) : { ok: true };
}

/** El rubro que la persona eligió para su negocio; null si no eligió ninguno (o todavía no existe la columna). */
export async function obtenerRubro(supabase: Cliente, negocioId: string): Promise<string | null> {
  const { data } = await supabase.from("negocio").select("rubro").eq("id", negocioId).maybeSingle();
  return data?.rubro ?? null;
}
