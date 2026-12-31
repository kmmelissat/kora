import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { FICHA_VENTA_VACIA, tieneFichaVenta, type FichaVenta } from "./fichaVenta";

type Cliente = SupabaseClient<Database>;

/**
 * Lo que la ficha guarda para vender un producto. Se lee aparte: si todavía no se corrió el SQL del SKU y del IVA, esas dos
 * columnas no existen y la ficha sigue funcionando con el código de barras, que sí está.
 */
export async function obtenerFichaVenta(supabase: Cliente, productoId: string): Promise<FichaVenta> {
  try {
    const { data, error } = await supabase.from("producto").select("sku, incluye_iva, codigo_barras").eq("id", productoId).maybeSingle();
    if (!error && data) return { sku: data.sku ?? null, incluyeIva: data.incluye_iva === true, codigoBarras: data.codigo_barras ?? null };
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
  if (ids.esta === null) return !iva.error;
  const sku = await supabase.from("producto").update({ sku: f.sku }).eq("id", ids.esta);
  const barras = await supabase.rpc("asignar_codigo_barras", { p_producto: ids.esta, p_codigo: f.codigoBarras });
  return !iva.error && !sku.error && !barras.error;
}

/** Al crear: solo se guarda si la persona llenó algo, así crear un producto no depende de que el SQL ya esté corrido. */
export async function guardarFichaVentaAlCrear(supabase: Cliente, id: string, f: FichaVenta): Promise<boolean> {
  if (!tieneFichaVenta(f)) return true;
  return guardarFichaVenta(supabase, { todas: [id], esta: id }, f);
}
