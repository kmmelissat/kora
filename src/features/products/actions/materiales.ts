"use server";

import { revalidatePath } from "next/cache";
import { leerDolares } from "@/domain/index";
import { CAMPO_PAGO_COMPRA } from "@/features/gestion/campos";
import { anotarCompra } from "@/features/gestion/compra";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { actualizarMaterial, crearMaterial, eliminarMaterial as borrarMaterial, leerLineasDeCompra, registrarCompraDeMateriales } from "../repositorioMateriales";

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

/**
 * Anota que se compraron materiales: sube lo que hay de cada uno y, si se dijo cuánto se pagó, el dinero sale de la cuenta hoy.
 * No baja la ganancia del mes: eso pasa cuando se hacen y se venden los productos (el costo de cada uno ya cuenta la receta).
 * Sin monto es «ya los tenía»: solo sube lo que hay.
 */
export async function anotarCompraDeMateriales(_anterior: EstadoMaterial, formData: FormData): Promise<EstadoMaterial> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { error: t.errorPermiso };
  const lineas = leerLineasDeCompra(String(formData.get("lineas") ?? ""));
  if (!lineas.length) return { error: t.compra.errorLineas };
  const textoMonto = String(formData.get("monto") ?? "").trim();
  const monto = textoMonto ? leerDolares(textoMonto) : null;
  if (textoMonto && (monto === null || monto <= 0)) return { error: t.compra.errorMonto };
  const cuenta = String(formData.get(CAMPO_PAGO_COMPRA) ?? "");
  if (monto && !cuenta) return { error: t.compra.errorCuenta };
  const r = await registrarCompraDeMateriales(supabase, negocio.id, lineas, monto ?? undefined);
  if (!r.ok) return { error: r.desconocido ? t.compra.errorMaterial(r.desconocido) : t.errorGeneral };
  if (monto) await anotarCompra(supabase, negocio.id, cuenta, monto, `Materiales: ${lineas.map((l) => l.nombre).join(", ")}`.slice(0, 100));
  revalidatePath("/", "layout");
  return { listo: t.compra.listo };
}
