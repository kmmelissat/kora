"use server";

import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { ARRANQUE, esRubro } from "../arranque";
import { limpiarNombre } from "../nombres";
import {
  borrarCategoria,
  crearCategoria,
  guardarRubro,
  ordenarCategorias,
  renombrarCategoria,
  resolverCategorias,
  type ResultadoCategoria,
} from "../repositorio";

const t = textos.categorias;

export type Respuesta = { ok: true } | { ok: false; error: string };

const mensaje = (r: Extract<ResultadoCategoria, { ok: false }>): string =>
  r.error === "vacia" ? t.errorVacia : r.error === "repetida" ? t.errorRepetida : r.error === "sin_permiso" ? t.errorPermiso : t.errorGeneral;

/** Corre el cambio si la persona gestiona el negocio, y avisa a las pantallas que lo muestran. */
async function cambiar(hacer: (s: Awaited<ReturnType<typeof negocioActual>>) => Promise<ResultadoCategoria>, evento: string): Promise<Respuesta> {
  const sesion = await negocioActual();
  if (!sesion.negocio.puedeGestionar) return { ok: false, error: t.errorPermiso };
  const r = await hacer(sesion);
  if (!r.ok) return { ok: false, error: mensaje(r) };
  await rastrearAccion(evento);
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function crearCategoriaAction(nombre: string): Promise<Respuesta> {
  return cambiar(({ supabase, negocio }) => crearCategoria(supabase, negocio.id, nombre), "categoria_creada");
}

/** Cambia el nombre de la categoría. (El vínculo con Explorar se guarda solo y no se muestra hasta que Explorar abra.) */
export async function guardarCategoriaAction(id: string, nombre: string): Promise<Respuesta> {
  return cambiar(({ supabase, negocio }) => renombrarCategoria(supabase, negocio.id, id, nombre), "categoria_editada");
}

/** Borra la categoría; sus productos pasan a `destino` o quedan sin categoría (null). */
export async function borrarCategoriaAction(id: string, destino: string | null): Promise<Respuesta> {
  return cambiar(({ supabase, negocio }) => borrarCategoria(supabase, negocio.id, id, destino), "categoria_borrada");
}

export async function ordenarCategoriasAction(ids: string[]): Promise<Respuesta> {
  return cambiar(({ supabase, negocio }) => ordenarCategorias(supabase, negocio.id, ids), "categorias_ordenadas");
}

/** La primera vez: guarda el rubro y crea las categorías de arranque que la persona dejó marcadas. */
export async function empezarConRubroAction(rubro: string, elegidas: string[]): Promise<Respuesta> {
  return cambiar(async ({ supabase, negocio }) => {
    if (!esRubro(rubro)) return { ok: false, error: "desconocido" };
    const guardado = await guardarRubro(supabase, negocio.id, rubro);
    if (!guardado.ok) return guardado;
    // Solo valen las que se ofrecieron para ese rubro: lo demás que llegue no se crea
    const validas = elegidas.map(limpiarNombre).filter((n) => ARRANQUE[rubro].includes(n));
    // Las de arranque se vinculan solo con categorías de ese rubro: mejor sin vincular que mal vinculadas
    if (validas.length) await resolverCategorias(supabase, negocio.id, validas, { soloRubro: true });
    return { ok: true };
  }, "categorias_arranque");
}
