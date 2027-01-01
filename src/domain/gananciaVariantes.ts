import type { Centavos } from "./dinero";
import { porcentaje } from "./porcentaje";

export type OpcionConPrecio = { precio: Centavos | null; costo: Centavos | null };

export type ResumenPorOpcion = {
  /** Cuántas opciones tiene el producto y cuántas ya tienen precio y costo para calcular */
  total: number;
  conCosto: number;
  precioDesde: Centavos;
  precioHasta: Centavos;
  /** Lo que queda por unidad: el peor y el mejor caso entre las opciones (puede ser negativo) */
  ganaDesde: Centavos;
  ganaHasta: Centavos;
  margenDesde: number;
  margenHasta: number;
  /** Alguna opción se vende por menos de lo que cuesta */
  hayPerdida: boolean;
};

/**
 * Cuánto deja un producto con variantes: el rango de ganancia y de margen entre sus opciones. Cada opción cuesta lo suyo
 * (`costo`) más lo que comparten todas (`compartidos`: envío, importación…, cada uno por unidad). Las que no tienen precio o costo todavía no cuentan;
 * si ninguna lo tiene, no hay resumen.
 */
export function resumenGananciaPorOpcion(opciones: readonly OpcionConPrecio[], compartidos: readonly Centavos[] = []): ResumenPorOpcion | null {
  const compartido = compartidos.reduce((s, m) => s + m, 0);
  const listas = opciones.flatMap((o) => (o.precio !== null && o.precio > 0 && o.costo !== null ? [{ precio: o.precio, ganancia: o.precio - (o.costo + compartido) }] : []));
  if (listas.length === 0) return null;
  const precios = listas.map((l) => l.precio);
  const ganancias = listas.map((l) => l.ganancia);
  const margenes = listas.map((l) => porcentaje(l.ganancia, l.precio) ?? 0);
  return {
    total: opciones.length,
    conCosto: listas.length,
    precioDesde: Math.min(...precios),
    precioHasta: Math.max(...precios),
    ganaDesde: Math.min(...ganancias),
    ganaHasta: Math.max(...ganancias),
    margenDesde: Math.min(...margenes),
    margenHasta: Math.max(...margenes),
    hayPerdida: ganancias.some((g) => g < 0),
  };
}
