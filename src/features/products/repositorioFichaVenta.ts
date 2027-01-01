import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { FICHA_VENTA_VACIA, tieneFichaVenta, type FichaVenta } from "./fichaVenta";
import { unidadGuardable } from "@/domain";

type Cliente = SupabaseClient<Database>;

/**
 * Lo que la ficha guarda para vender un producto. Se lee aparte: si todavía no se corrió el SQL del SKU y del IVA, esas dos
 * columnas no existen y la ficha sigue funcionando con el código de barras, que sí está.
 */
export async function obtenerFichaVenta(supabase: Cliente, productoId: string): Promise<FichaVenta> {
  try {
    const { data, error } = await supabase.from("producto").select("sku, incluye_iva, codigo_barras, unidad").eq("id", productoId).maybeSingle();
    if (!error && data) return { sku: data.sku ?? null, incluyeIva: data.incluye_iva === true, codigoBarras: data.codigo_barras ?? null, unidad: unidadGuardable(data.unidad) };
  } catch {
    // sigue con lo que sí existe
  }
  try {
    // Sin el SQL de la unidad de venta
    const { data, error } = await supabase.from("producto").select("sku, incluye_iva, codigo_barras").eq("id", productoId).maybeSingle();
    if (!error && data) return { sku: data.sku ?? null, incluyeIva: data.incluye_iva === true, codigoBarras: data.codigo_barras ?? null, unidad: null };
  } catch {
    // sigue con lo que sí existe
  }
  const { data } = await supabase.from("producto").select("codigo_barras").eq("id", productoId).maybeSingle();
  return { ...FICHA_VENTA_VACIA, codigoBarras: data?.codigo_barras ?? null };
}

/** El nombre del producto que ya usa ese código de barras en el negocio (menos el que se está editando), o null si está libre. */
export async function productoConCodigo(supabase: Cliente, negocioId: string, codigo: string, exceptoId?: string): Promise<string | null> {
  let consulta = supabase.from("producto").select("nombre").eq("negocio_id", negocioId).eq("codigo_barras", codigo).limit(1);
  if (exceptoId) consulta = consulta.neq("id", exceptoId);
  const { data } = await consulta.maybeSingle();
  return data?.nombre ?? null;
}

/**
 * Guarda la ficha de venta. El IVA vale para todas las variantes; el SKU y el código de barras son de un solo producto
 * (`esta`), y con variantes no se piden. Devuelve false si algo no se pudo guardar.
 */
export async function guardarFichaVenta(supabase: Cliente, ids: { todas: string[]; esta: string | null }, f: FichaVenta): Promise<boolean> {
  const iva = await supabase.from("producto").update({ incluye_iva: f.incluyeIva }).in("id", ids.todas);
  // La unidad también vale para todas las variantes. Sin su SQL falla, y solo importa si la persona eligió una
  const unidad = await supabase.from("producto").update({ unidad: f.unidad }).in("id", ids.todas);
  if (ids.esta === null) return !iva.error && (f.unidad === null || !unidad.error);
  const sku = await supabase.from("producto").update({ sku: f.sku }).eq("id", ids.esta);
  const barras = await supabase.rpc("asignar_codigo_barras", { p_producto: ids.esta, p_codigo: f.codigoBarras });
  return !iva.error && (f.unidad === null || !unidad.error) && !sku.error && !barras.error;
}

/**
 * El código propio y el de barras de una variante. Solo toca esos dos campos (el IVA y la unidad son de todas). Si no se
 * llenó ninguno y la variante es nueva, no hace nada: así crear no depende de que el SQL del SKU ya esté corrido.
 */
export async function guardarCodigosDeVariante(
  supabase: Cliente,
  id: string,
  codigos: { sku: string | null; barras: string | null },
  esNueva: boolean,
): Promise<boolean> {
  if (esNueva && codigos.sku === null && codigos.barras === null) return true;
  const sku = await supabase.from("producto").update({ sku: codigos.sku }).eq("id", id);
  const barras = await supabase.rpc("asignar_codigo_barras", { p_producto: id, p_codigo: codigos.barras });
  return !sku.error && !barras.error;
}

/** Al crear: solo se guarda si la persona llenó algo, así crear un producto no depende de que el SQL ya esté corrido. */
export async function guardarFichaVentaAlCrear(supabase: Cliente, id: string, f: FichaVenta): Promise<boolean> {
  if (!tieneFichaVenta(f)) return true;
  return guardarFichaVenta(supabase, { todas: [id], esta: id }, f);
}
