import { combinarOpciones, MAXIMO_VARIANTES } from "./variantes";
import { MAX_SKU } from "./fichaVenta";
import { MAX_ETIQUETA_VARIANTE } from "./limites";

// Las variantes que Kori ve en una foto del lote («Varios productos»): el cruce de sus opciones arma las filas y cada
// fila lleva su precio, sus unidades, lo que costó y su código propio. La pantalla y la acción comparten estas reglas.

/** Lo que se escribe de cada variante; los números van como texto porque así llegan del formulario. */
export type FilaDeLote = { etiqueta: string; precio: string; cantidad: string; compra: string; sku: string };

/** Las opciones del cruce («Modelo», «Lunares») y las combinaciones que salen de ellas. */
export type VariantesDeLote = { nombres: string[]; filas: FilaDeLote[] };

/**
 * Las filas que salen de cruzar las opciones que Kori vio; null si no llegan a dos variantes o son demasiadas para una tabla.
 * Si el cruce se pasa del tope por una opción que Kori solo supuso (el modelo del teléfono), se arma sin ella: lo que se ve en la foto va primero.
 */
export function variantesDeOpciones(opciones: readonly { nombre: string; valores: string[]; sugerida?: boolean }[]): VariantesDeLote | null {
  const conValores = opciones.filter((o) => o.valores.some((v) => v.trim()));
  const etiquetas = combinarOpciones(conValores.map((o) => o.valores));
  if (etiquetas.length > MAXIMO_VARIANTES && conValores.some((o) => o.sugerida)) return variantesDeOpciones(conValores.filter((o) => !o.sugerida));
  if (etiquetas.length < 2 || etiquetas.length > MAXIMO_VARIANTES) return null;
  return {
    nombres: conValores.map((o) => o.nombre.trim().slice(0, 30)),
    filas: etiquetas.map((etiqueta) => ({ etiqueta, precio: "", cantidad: "", compra: "", sku: "" })),
  };
}

/** Lee lo que llega del campo oculto de una foto: solo vale con la forma esperada y con dos variantes o más. */
export function leerVariantesDeLote(crudo: unknown): VariantesDeLote | null {
  if (typeof crudo !== "object" || crudo === null) return null;
  const { nombres, filas } = crudo as { nombres?: unknown; filas?: unknown };
  if (!Array.isArray(filas) || filas.length < 2 || filas.length > MAXIMO_VARIANTES) return null;
  const texto = (o: Record<string, unknown>, k: string, largo: number) => (typeof o[k] === "string" ? (o[k] as string).trim().slice(0, largo) : "");
  const leidas: FilaDeLote[] = [];
  for (const f of filas) {
    if (typeof f !== "object" || f === null) return null;
    const o = f as Record<string, unknown>;
    leidas.push({
      // Una etiqueta larga no se recorta en silencio: la acción la rechaza con su aviso
      etiqueta: typeof o.etiqueta === "string" ? o.etiqueta.trim() : "",
      precio: texto(o, "precio", 20),
      cantidad: texto(o, "cantidad", 6),
      compra: texto(o, "compra", 20),
      sku: texto(o, "sku", MAX_SKU),
    });
  }
  return {
    nombres: Array.isArray(nombres) ? nombres.filter((n): n is string => typeof n === "string" && !!n.trim()).map((n) => n.trim().slice(0, 30)).slice(0, 3) : [],
    filas: leidas,
  };
}

/** ¿Alguna etiqueta no cabe en lo que guarda la base? Devuelve la primera que no. */
export const etiquetaLarga = (v: VariantesDeLote) => v.filas.find((f) => f.etiqueta.length > MAX_ETIQUETA_VARIANTE)?.etiqueta ?? null;
