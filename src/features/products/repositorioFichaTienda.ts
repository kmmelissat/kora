import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { FICHA_TIENDA_INICIAL, tieneAjustesDeVenta, tieneFichaTienda, type FichaTienda } from "./fichaTienda";

type Cliente = SupabaseClient<Database>;

/**
 * Lo que la ficha decide sobre la tienda. Se lee aparte: si todavía no se corrió el SQL de «mostrar en mi tienda», de Google y de
 * «caja, destacado, programar, etiquetas y proveedor», esas columnas no existen y la ficha sigue funcionando; `activa` dice si ya están.
 */
export async function obtenerFichaTienda(supabase: Cliente, productoId: string): Promise<{ ficha: FichaTienda; activa: boolean }> {
  try {
    const { data, error } = await supabase
      .from("producto")
      .select("visible_en_tienda, seo_titulo, seo_descripcion, vender_en_caja, destacado_en_tienda, publicar_en, etiquetas, proveedor")
      .eq("id", productoId)
      .maybeSingle();
    if (!error && data) {
      return {
        activa: true,
        ficha: {
          // Si está programado, lo que la persona quiere es que se muestre: quedó oculto solo hasta esa hora
          visible: data.publicar_en ? true : data.visible_en_tienda !== false,
          seoTitulo: data.seo_titulo ?? null,
          seoDescripcion: data.seo_descripcion ?? null,
          venderEnCaja: data.vender_en_caja !== false,
          destacado: data.destacado_en_tienda === true,
          publicarEn: data.publicar_en ?? null,
          etiquetas: data.etiquetas ?? [],
          proveedor: data.proveedor ?? null,
        },
      };
    }
  } catch {
    // sigue sin ellas
  }
  return { ficha: FICHA_TIENDA_INICIAL, activa: false };
}

/**
 * Guarda lo de la tienda. Mostrar u ocultar vale para todas las variantes (`todas`), igual que la caja, el destacado, la fecha,
 * las etiquetas y el proveedor; el texto de Google, para las páginas que se indiquen (`seo`).
 * Si las columnas todavía no existen (`activa` falso) solo se intenta cuando la persona cambió algo: así guardar un producto
 * no depende de que el SQL ya esté corrido. Devuelve false si algo no se pudo guardar.
 */
export async function guardarFichaTienda(
  supabase: Cliente,
  ids: { todas: string[]; seo: string[] },
  f: FichaTienda,
  activa: boolean,
): Promise<boolean> {
  if (!activa && !tieneFichaTienda(f)) return true;
  // Con fecha de publicación queda oculto hasta esa hora; la tarea programada lo pasa a visible
  const visible = await supabase.from("producto").update({ visible_en_tienda: f.publicarEn ? false : f.visible }).in("id", ids.todas);
  let ok = !visible.error;
  // Lo nuevo va aparte: sin su SQL solo se intenta si la persona lo usó (o si las columnas ya existen)
  if (activa || tieneAjustesDeVenta(f)) {
    const venta = await supabase
      .from("producto")
      .update({
        vender_en_caja: f.venderEnCaja,
        destacado_en_tienda: f.destacado,
        publicar_en: f.publicarEn,
        etiquetas: f.etiquetas,
        proveedor: f.proveedor,
      })
      .in("id", ids.todas);
    ok = ok && !venta.error;
  }
  if (!ids.seo.length) return ok;
  const seo = await supabase.from("producto").update({ seo_titulo: f.seoTitulo, seo_descripcion: f.seoDescripcion }).in("id", ids.seo);
  return ok && !seo.error;
}

/** Los proveedores y las etiquetas que el negocio ya usó, para completar mientras escribe. Sin el SQL, salen vacíos. */
export async function sugerenciasDeOrganizacion(supabase: Cliente, negocioId: string): Promise<{ proveedores: string[]; etiquetas: string[] }> {
  try {
    const { data, error } = await supabase.from("producto").select("proveedor, etiquetas").eq("negocio_id", negocioId).limit(1000);
    if (error || !data) return { proveedores: [], etiquetas: [] };
    const unicos = (xs: string[]) => [...new Set(xs.map((x) => x.trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    return {
      proveedores: unicos(data.map((p) => p.proveedor ?? "")),
      etiquetas: unicos(data.flatMap((p) => p.etiquetas ?? [])),
    };
  } catch {
    return { proveedores: [], etiquetas: [] };
  }
}
