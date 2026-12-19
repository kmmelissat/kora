import { aCentavos, type Centavos } from "./dinero";

/** El descuento que se le ofrece a quien viene de la joinlist: un porcentaje del plan o un monto fijo en dólares. */
export type DescuentoJoinlist =
  | { tipo: "porcentaje"; valor: number; meses: number | null }
  | { tipo: "monto"; valor: number; meses: number | null };

/** ¿El descuento tiene sentido? Porcentaje entre 0 y 100 (sin incluir 0), o un monto positivo con a lo más dos decimales. */
export function descuentoJoinlistValido(d: DescuentoJoinlist): boolean {
  if (!Number.isFinite(d.valor) || d.valor <= 0) return false;
  if (d.meses !== null && (!Number.isInteger(d.meses) || d.meses < 1)) return false;
  return d.tipo === "porcentaje" ? d.valor <= 100 : aCentavos(d.valor) === Math.round(d.valor * 100) && d.valor === aCentavos(d.valor) / 100;
}

/** Cuánto se rebaja de un precio. Nunca más que el precio. */
export function rebajaJoinlist(precio: Centavos, d: DescuentoJoinlist): Centavos {
  const rebaja = d.tipo === "porcentaje" ? Math.round((precio * d.valor) / 100) : aCentavos(d.valor);
  return Math.min(precio, Math.max(0, rebaja));
}

/** El precio con el descuento puesto. */
export const precioConDescuentoJoinlist = (precio: Centavos, d: DescuentoJoinlist): Centavos => precio - rebajaJoinlist(precio, d);
