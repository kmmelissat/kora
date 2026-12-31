import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";
import { FICHA_TIENDA_INICIAL, tieneFichaTienda, type FichaTienda } from "./fichaTienda";

type Cliente = SupabaseClient<Database>;

/**
 * Lo que la ficha decide sobre la tienda. Se lee aparte: si todavía no se corrió el SQL de «mostrar en mi tienda» y de Google,
 * esas columnas no existen y la ficha sigue funcionando; `activa` dice si ya están.
 */
export async function obtenerFichaTienda(supabase: Cliente, productoId: string): Promise<{ ficha: FichaTienda; activa: boolean }> {
  try {
    const { data, error } = await supabase.from("producto").select("visible_en_tienda, seo_titulo, seo_descripcion").eq("id", productoId).maybeSingle();
    if (!error && data) {
      return { activa: true, ficha: { visible: data.visible_en_tienda !== false, seoTitulo: data.seo_titulo ?? null, seoDescripcion: data.seo_descripcion ?? null } };
    }
  } catch {
    // sigue sin ellas
  }
  return { ficha: FICHA_TIENDA_INICIAL, activa: false };
}

/**
 * Guarda lo de la tienda. Mostrar u ocultar vale para todas las variantes (`todas`); el texto de Google, para las páginas que se indiquen (`seo`).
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
  const visible = await supabase.from("producto").update({ visible_en_tienda: f.visible }).in("id", ids.todas);
  if (!ids.seo.length) return !visible.error;
  const seo = await supabase.from("producto").update({ seo_titulo: f.seoTitulo, seo_descripcion: f.seoDescripcion }).in("id", ids.seo);
  return !visible.error && !seo.error;
}
