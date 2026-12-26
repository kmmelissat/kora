import type { Centavos } from "./dinero";

/** Lo que se hizo con un material: cuántas unidades de un producto, cuánto lleva la receta y cuántas salen cada vez. */
export type ConsumoDeMaterial = { unidades: number; cantidad: number; rinde: number };

/**
 * Cuánto queda de un material: lo que se compró menos lo que se gastó al hacer los productos (unidades × lo que lleva la receta
 * ÷ lo que rinde). Se cuenta al hacerlos, no al venderlos: los productos ya hechos están en el inventario. Redondea a milésimas.
 */
export function existenciaDeMaterial(compradas: number, consumos: readonly ConsumoDeMaterial[]): number {
  const gastado = consumos.reduce((suma, c) => suma + (c.unidades * c.cantidad) / Math.max(c.rinde, 1), 0);
  return Math.round((compradas - gastado) * 1000) / 1000;
}

/** Lo que valen los materiales que quedan, a su precio de hoy. Lo que se acabó (o se pasó) no resta. */
export const valorDeMaterial = (precio: Centavos, existencia: number): Centavos => Math.round(precio * Math.max(existencia, 0));

/** Una cantidad de material para mostrar: a centésimas, sin ceros de más (2.5, no 2.500000001). */
export const cantidadParaMostrar = (cantidad: number): number => Math.round(cantidad * 100) / 100;
