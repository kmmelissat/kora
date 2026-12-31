// Lo que la ficha de un producto guarda para venderlo: su código propio (SKU), su código de barras y si el precio ya incluye el IVA.
// Las reglas viven aquí (puras y con pruebas); el formulario, las acciones y el repositorio las comparten.

export const MAX_SKU = 40;
export const MAX_BARRAS = 64;

export type FichaVenta = {
  /** El código que el negocio le pone a su producto; null si no usa */
  sku: string | null;
  /** true si el precio de venta ya trae el IVA adentro */
  incluyeIva: boolean;
  /** Lo que lee el lector o la cámara; único por negocio */
  codigoBarras: string | null;
};

export const FICHA_VENTA_VACIA: FichaVenta = { sku: null, incluyeIva: false, codigoBarras: null };

/** Un código sin espacios de más y con su largo máximo; vacío es null. */
const limpio = (crudo: string | undefined, largo: number) => (crudo ?? "").trim().slice(0, largo) || null;

/** Lee estos campos del formulario. El interruptor del IVA manda "on" cuando está prendido y nada cuando no. */
export function leerFichaVenta(valores: Record<string, string>): FichaVenta {
  return {
    sku: limpio(valores.sku, MAX_SKU),
    incluyeIva: valores.incluye_iva === "on",
    codigoBarras: limpio(valores.codigo_barras, MAX_BARRAS),
  };
}

/** ¿Hay algo distinto de lo de siempre? Sirve para no fallar si todavía falta el SQL y la persona no usó estos campos. */
export const tieneFichaVenta = (f: FichaVenta) => f.sku !== null || f.incluyeIva || f.codigoBarras !== null;

/** Los campos con los que arranca el formulario de edición. */
export function valoresDeFichaVenta(f: FichaVenta): Record<string, string> {
  return { sku: f.sku ?? "", codigo_barras: f.codigoBarras ?? "", ...(f.incluyeIva ? { incluye_iva: "on" } : {}) };
}
