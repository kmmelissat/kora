// Lo que la ficha de un producto decide sobre la tienda en línea: si se muestra y cómo aparece en Google.
// Las reglas viven aquí (puras y con pruebas); el formulario, las acciones y el repositorio las comparten.

export const MAX_SEO_TITULO = 70;
export const MAX_SEO_DESCRIPCION = 160;

export type FichaTienda = {
  /** true si la tienda lo muestra y se puede pedir. Un producto nuevo se muestra. */
  visible: boolean;
  /** El título que se ve en Google; null si se deja el de siempre (nombre · tienda) */
  seoTitulo: string | null;
  /** La descripción que se ve en Google; null si se deja la descripción del producto */
  seoDescripcion: string | null;
};

export const FICHA_TIENDA_INICIAL: FichaTienda = { visible: true, seoTitulo: null, seoDescripcion: null };

const limpio = (crudo: string | undefined, largo: number) => (crudo ?? "").trim().replace(/\s+/g, " ").slice(0, largo) || null;

/** Lee estos campos del formulario. La visibilidad viaja como "1" o "0"; sin el campo, se muestra. */
export function leerFichaTienda(valores: Record<string, string>): FichaTienda {
  return {
    visible: valores.visible_en_tienda !== "0",
    seoTitulo: limpio(valores.seo_titulo, MAX_SEO_TITULO),
    seoDescripcion: limpio(valores.seo_descripcion, MAX_SEO_DESCRIPCION),
  };
}

/** ¿Hay algo distinto de lo de siempre? Sirve para no fallar si todavía falta el SQL y la persona no tocó estos campos. */
export const tieneFichaTienda = (f: FichaTienda) => !f.visible || f.seoTitulo !== null || f.seoDescripcion !== null;

/** Los campos con los que arranca el formulario de edición. */
export function valoresDeFichaTienda(f: FichaTienda): Record<string, string> {
  return { visible_en_tienda: f.visible ? "1" : "0", seo_titulo: f.seoTitulo ?? "", seo_descripcion: f.seoDescripcion ?? "" };
}

/** Lo que Google mostraría: el título y la descripción propios, o los de siempre. */
export function vistaEnGoogle(f: FichaTienda, porDefecto: { titulo: string; descripcion: string }) {
  return { titulo: f.seoTitulo ?? porDefecto.titulo, descripcion: f.seoDescripcion ?? porDefecto.descripcion };
}

/** Primera letra en mayúscula; lo demás tal cual. */
export const conMayuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/** Corta en la última palabra completa que cabe, sin dejar un pedazo de palabra ni signos sueltos al final. */
export function recortarEnPalabra(texto: string, max: number): string {
  const t = texto.trim().replace(/\s+/g, " ");
  if (t.length <= max) return t;
  const corte = t.slice(0, max + 1);
  const hasta = corte.lastIndexOf(" ");
  const base = hasta > max * 0.6 ? corte.slice(0, hasta) : t.slice(0, max);
  return base.replace(/[\s,;:·\-–—]+$/, "");
}

/** El título de Google que propone Kori: con el nombre de la tienda al final si cabe; si no, solo el título recortado. */
export function tituloDeGoogle(titulo: string | null | undefined, tienda: string): string | null {
  const limpio = conMayuscula((titulo ?? "").trim().replace(/\s+/g, " "));
  if (!limpio) return null;
  const conTienda = `${limpio} · ${tienda.trim()}`;
  return tienda.trim() && conTienda.length <= MAX_SEO_TITULO ? conTienda : recortarEnPalabra(limpio, MAX_SEO_TITULO);
}
