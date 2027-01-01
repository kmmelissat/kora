// Lo que la ficha de un producto decide sobre la tienda en línea: si se muestra y cómo aparece en Google.
// Las reglas viven aquí (puras y con pruebas); el formulario, las acciones y el repositorio las comparten.

export const MAX_SEO_TITULO = 70;
export const MAX_SEO_DESCRIPCION = 160;

export const MAX_ETIQUETAS = 10;
export const MAX_LARGO_ETIQUETA = 24;
export const MAX_PROVEEDOR = 60;

/** El Salvador no tiene horario de verano: siempre es UTC−6. */
const DESFASE_SV = "-06:00";
const MS_DESFASE_SV = 6 * 60 * 60 * 1000;

export type FichaTienda = {
  /** true si la persona quiere que la tienda lo muestre y se pueda pedir. Un producto nuevo se muestra. Con `publicarEn`, es lo que pasará a esa hora. */
  visible: boolean;
  /** El título que se ve en Google; null si se deja el de siempre (nombre · tienda) */
  seoTitulo: string | null;
  /** La descripción que se ve en Google; null si se deja la descripción del producto */
  seoDescripcion: string | null;
  /** Si aparece en Vender (la caja del local). Un producto nuevo aparece. */
  venderEnCaja: boolean;
  /** Si sale primero al entrar a la tienda en línea */
  destacado: boolean;
  /** Fecha y hora (ISO) en que la tienda lo empieza a mostrar; null si se muestra desde que se guarda */
  publicarEn: string | null;
  etiquetas: string[];
  /** A quién se lo compra; null si no lo anota */
  proveedor: string | null;
};

export const FICHA_TIENDA_INICIAL: FichaTienda = {
  visible: true,
  seoTitulo: null,
  seoDescripcion: null,
  venderEnCaja: true,
  destacado: false,
  publicarEn: null,
  etiquetas: [],
  proveedor: null,
};

const limpio = (crudo: string | undefined, largo: number) => (crudo ?? "").trim().replace(/\s+/g, " ").slice(0, largo) || null;

/** Etiquetas separadas por coma: sin vacías, sin repetidas (sin importar mayúsculas) y con un máximo. */
export function leerEtiquetas(crudo: string | undefined): string[] {
  const vistas = new Set<string>();
  const salida: string[] = [];
  for (const parte of (crudo ?? "").split(/[,\n]/)) {
    const e = limpio(parte, MAX_LARGO_ETIQUETA);
    if (!e || vistas.has(e.toLowerCase())) continue;
    vistas.add(e.toLowerCase());
    salida.push(e);
    if (salida.length >= MAX_ETIQUETAS) break;
  }
  return salida;
}

/** «2026-01-15T09:30» (la hora que escribió la persona, de El Salvador) → ISO; null si no es una fecha válida. */
export function fechaDeElSalvador(local: string | undefined): string | null {
  const l = (local ?? "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(l)) return null;
  const d = new Date(`${l}:00${DESFASE_SV}`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/** ISO → «2026-01-15T09:30» en la hora de El Salvador, para el campo de fecha. */
export function aFechaLocal(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "" : new Date(d.getTime() - MS_DESFASE_SV).toISOString().slice(0, 16);
}

/**
 * Lee estos campos del formulario. La visibilidad, la caja y el destacado viajan como "1" o "0"; sin el campo de visibilidad o
 * de caja, valen sí. «Programar» solo cuenta si el producto se va a mostrar y la fecha todavía no pasó.
 */
export function leerFichaTienda(valores: Record<string, string>, ahora: Date = new Date()): FichaTienda {
  const visible = valores.visible_en_tienda !== "0";
  const fecha = valores.publicar === "programar" ? fechaDeElSalvador(valores.publicar_en) : null;
  return {
    visible,
    seoTitulo: limpio(valores.seo_titulo, MAX_SEO_TITULO),
    seoDescripcion: limpio(valores.seo_descripcion, MAX_SEO_DESCRIPCION),
    venderEnCaja: valores.vender_en_caja !== "0",
    destacado: valores.destacado_en_tienda === "1",
    publicarEn: visible && fecha && new Date(fecha).getTime() > ahora.getTime() ? fecha : null,
    etiquetas: leerEtiquetas(valores.etiquetas),
    proveedor: limpio(valores.proveedor, MAX_PROVEEDOR),
  };
}

/** ¿Hay algo distinto de lo de siempre? Sirve para no fallar si todavía falta el SQL y la persona no tocó estos campos. */
export const tieneFichaTienda = (f: FichaTienda) =>
  !f.visible ||
  f.seoTitulo !== null ||
  f.seoDescripcion !== null ||
  tieneAjustesDeVenta(f);

/** Lo que vino con el SQL de «caja, destacado, programar, etiquetas y proveedor». */
export const tieneAjustesDeVenta = (f: FichaTienda) =>
  !f.venderEnCaja || f.destacado || f.publicarEn !== null || f.etiquetas.length > 0 || f.proveedor !== null;

/** Los campos con los que arranca el formulario de edición. */
export function valoresDeFichaTienda(f: FichaTienda): Record<string, string> {
  return {
    visible_en_tienda: f.visible ? "1" : "0",
    seo_titulo: f.seoTitulo ?? "",
    seo_descripcion: f.seoDescripcion ?? "",
    vender_en_caja: f.venderEnCaja ? "1" : "0",
    destacado_en_tienda: f.destacado ? "1" : "0",
    publicar: f.publicarEn ? "programar" : "ahora",
    publicar_en: aFechaLocal(f.publicarEn),
    etiquetas: f.etiquetas.join(", "),
    proveedor: f.proveedor ?? "",
  };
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
