"use server";

import { revalidatePath } from "next/cache";
import { leerDolares } from "@/domain/index";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { actualizarMaterial, crearMaterial, eliminarMaterial as borrarMaterial } from "../repositorioMateriales";

const t = textos.productos.materiales;

export type EstadoMaterial = { error?: string; listo?: string };

/** Lee y valida lo escrito de un material. */
function leerMaterial(formData: FormData) {
  const nombre = String(formData.get("nombre") ?? "").trim();
  const unidad = String(formData.get("unidad") ?? "").trim();
  const precio = leerDolares(String(formData.get("precio") ?? ""));
  if (!nombre || nombre.length > 80) return { error: t.errorNombre };
  if (!unidad || unidad.length > 20) return { error: t.errorUnidad };
  if (precio === null) return { error: t.errorPrecio };
  return { datos: { nombre, unidad, precio } };
}

/** Agrega un material nuevo a Mis materiales. */
export async function agregarMaterial(_anterior: EstadoMaterial, formData: FormData): Promise<EstadoMaterial> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { error: t.errorPermiso };
  const leido = leerMaterial(formData);
  if (!leido.datos) return { error: leido.error };
  const r = await crearMaterial(supabase, negocio.id, leido.datos);
  if (r === "repetido") return { error: t.errorRepetido };
  if (r === "error") return { error: t.errorGeneral };
  revalidatePath("/productos/materiales");
  return { listo: t.listo };
}

/** Cambia un material; si cambió el precio o la unidad, los productos que lo usan recalculan su costo. */
export async function guardarMaterial(id: string, _anterior: EstadoMaterial, formData: FormData): Promise<EstadoMaterial> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { error: t.errorPermiso };
  const leido = leerMaterial(formData);
  if (!leido.datos) return { error: leido.error };
  const cambiados = await actualizarMaterial(supabase, negocio.id, id, leido.datos);
  if (cambiados === null) return { error: t.errorGeneral };
  revalidatePath("/", "layout");
  return { listo: cambiados > 0 ? t.actualizados(cambiados) : t.listo };
}

/** Borra un material que ningún producto usa. */
export async function eliminarMaterial(id: string): Promise<void> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return;
  await borrarMaterial(supabase, negocio.id, id);
  revalidatePath("/productos/materiales");
}
