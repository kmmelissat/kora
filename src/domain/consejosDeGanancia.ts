import type { Centavos } from "./dinero";
import { porcentaje } from "./porcentaje";
import { lecturaDeGanancia, MARGEN_SANO } from "./lecturaDeGanancia";

/**
 * Lo que Kori avisa debajo de «Cuánto ganas». Son cuentas con lo que la persona ya escribió, nunca datos inventados:
 * a qué precio el margen sería sano, en qué venta recupera lo que pagó y qué gastos se le pueden estar olvidando.
 */
export type ConsejoDeGanancia =
  /** Con este precio el margen sería sano */
  | { tipo: "precio"; sugerido: Centavos; ganancia: Centavos; margen: number }
  /** Con `ventas` ventas ya recupera lo que pagó por las `unidades` */
  | { tipo: "recuperas"; ventas: number; unidades: number }
  /** Gastos que este negocio suele anotar y aquí están vacíos (envío, importación) */
  | { tipo: "faltan"; rubros: string[] };

/** Los que caben sin alargar la columna fija de la ficha */
export const MAXIMO_CONSEJOS = 2;

/**
 * Los consejos de un producto, del que más duele al que menos: primero lo que puede estar costando dinero sin que se note
 * (gastos sin anotar, vender con pérdida o con poco margen) y al final la buena noticia de cuándo recupera lo pagado.
 * `gastosSinAnotar` son las claves de los rubros que se piden y están vacíos; la pantalla decide cuáles cuentan.
 */
export function consejosDeGanancia({
  precio,
  costo,
  unidades,
  gastosSinAnotar = [],
}: {
  precio: Centavos | null;
  costo: Centavos | null;
  unidades: number;
  gastosSinAnotar?: readonly string[];
}): ConsejoDeGanancia[] {
  const lectura = lecturaDeGanancia(precio, costo);
  if (lectura.tipo === "vacio" || precio === null || costo === null) return [];
  const consejos: ConsejoDeGanancia[] = [];

  if (gastosSinAnotar.length) consejos.push({ tipo: "faltan", rubros: [...gastosSinAnotar] });

  if ((lectura.tipo === "pierde" || lectura.tipo === "poco") && lectura.sugerido !== null && lectura.sugerido > precio) {
    const ganancia = lectura.sugerido - costo;
    consejos.push({ tipo: "precio", sugerido: lectura.sugerido, ganancia, margen: porcentaje(ganancia, lectura.sugerido) ?? MARGEN_SANO });
  }

  if (lectura.tipo !== "pierde" && unidades >= 2 && precio > costo) {
    // Enteros hasta el final: cuántas ventas suman lo que costaron todas las unidades
    const ventas = Math.ceil((costo * unidades) / precio);
    if (ventas <= unidades) consejos.push({ tipo: "recuperas", ventas, unidades });
  }

  return consejos.slice(0, MAXIMO_CONSEJOS);
}
