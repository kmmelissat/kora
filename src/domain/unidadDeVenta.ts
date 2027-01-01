// En qué se vende un producto: por unidad (lo normal), por par, por libra, por kilo… Es una etiqueta para el precio y la cantidad:
// las cantidades siguen siendo números enteros (12 libras, no 12 y media). Las reglas viven aquí; el formulario y las pantallas las comparten.

export const UNIDADES_DE_VENTA = ["unidad", "par", "docena", "paquete", "libra", "kilo", "metro", "litro"] as const;
export type UnidadDeVenta = (typeof UNIDADES_DE_VENTA)[number];

/** Lo normal: no se escribe nada junto al precio */
export const UNIDAD_POR_DEFECTO: UnidadDeVenta = "unidad";

export const esUnidadDeVenta = (x: string | null | undefined): x is UnidadDeVenta => UNIDADES_DE_VENTA.includes(x as UnidadDeVenta);

/** La unidad guardada: null si es la de siempre o no es una válida. */
export const unidadGuardable = (x: string | null | undefined): UnidadDeVenta | null => (esUnidadDeVenta(x) && x !== UNIDAD_POR_DEFECTO ? x : null);

/** Lo que va junto al precio: « / libra». Por unidad, nada. */
export function sufijoDePrecio(unidad: string | null | undefined, por: Record<UnidadDeVenta, { por: string }>): string {
  const u = unidadGuardable(unidad);
  return u ? ` / ${por[u].por}` : "";
}
