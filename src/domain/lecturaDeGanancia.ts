import type { Centavos } from "./dinero";
import { porcentaje } from "./porcentaje";
import { precioSugerido } from "./precio";

/** Un margen que se considera sano para vender, en por ciento del precio. */
export const MARGEN_SANO = 30;
/** Por debajo de esto, lo que queda es poco: se avisa y se propone un precio. */
export const MARGEN_POCO = 15;

/**
 * Cómo se lee lo que deja un producto con su precio y su costo: lo que Kori dice en la tarjeta «Cuánto ganas».
 * Las cuentas viven aquí; la pantalla solo elige la frase.
 */
export type LecturaDeGanancia =
  | { tipo: "vacio" }
  | { tipo: "pierde"; perdida: Centavos; sugerido: Centavos | null }
  | { tipo: "poco"; ganancia: Centavos; margen: number; sugerido: Centavos | null }
  | { tipo: "bien"; ganancia: Centavos; margen: number };

export function lecturaDeGanancia(precio: Centavos | null, costo: Centavos | null): LecturaDeGanancia {
  if (precio === null || costo === null || precio <= 0) return { tipo: "vacio" };
  const ganancia = precio - costo;
  const sugerido = precioSugerido(costo, MARGEN_SANO);
  if (ganancia < 0) return { tipo: "pierde", perdida: -ganancia, sugerido };
  const margen = porcentaje(ganancia, precio) ?? 0;
  if (margen < MARGEN_POCO) return { tipo: "poco", ganancia, margen, sugerido };
  return { tipo: "bien", ganancia, margen };
}
