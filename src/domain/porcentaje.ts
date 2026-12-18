import type { Centavos } from "./dinero";

/** Qué parte de un total es algo, en por ciento entero (30 de 120 → 25). Sin total no hay porcentaje: null. */
export function porcentaje(parte: number, total: number): number | null {
  if (!(total > 0)) return null;
  return Math.round((parte / total) * 100);
}

/** Cuánto bajó el precio, en por ciento entero: de $40 a $30 es 25. */
export const porcentajeDescuento = (anterior: Centavos, actual: Centavos): number =>
  porcentaje(anterior - actual, anterior) ?? 0;

/** Cuánto cambió algo contra antes, en por ciento entero con signo (de 100 a 80 es −20). Sin base, null. */
export const variacion = (actual: number, anterior: number): number | null => porcentaje(actual - anterior, anterior);

/** El promedio de varios montos, redondeado al centavo. Sin montos, null. */
export const promedioDeMontos = (montos: readonly Centavos[]): Centavos | null =>
  montos.length ? Math.round(montos.reduce((s, m) => s + m, 0) / montos.length) : null;
