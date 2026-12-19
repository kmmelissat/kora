import type { Centavos } from "./dinero";

/**
 * Los montos de ejemplo de la landing: ventas menos costos y gastos es la ganancia. No son datos de nadie;
 * viven acá para que las pantallas no calculen (kora/montos-en-dominio) y para que sumen siempre.
 */
const VENTAS: Centavos = 14_400;
const COSTOS: Centavos = 4_100;
const GASTOS: Centavos = 1_600;

export const GANANCIA_EJEMPLO = {
  ventas: VENTAS,
  /** Lo que costaron los productos vendidos */
  costos: COSTOS,
  /** Empaque, publicidad, transporte… */
  gastos: GASTOS,
  costosYGastos: COSTOS + GASTOS,
  ganancia: VENTAS - COSTOS - GASTOS,
} as const;

/** La chaqueta de ejemplo: lo que cobrás, lo que te costó y lo que ganás por unidad. */
export const PRODUCTO_EJEMPLO = { precio: 2_500 as Centavos, costo: 1_400 as Centavos, ganancia: 2_500 - 1_400 } as const;

/** Cuánto va del conteo de la ganancia cuando la animación lleva `progreso` (de 0 a 1), en centavos enteros. */
export const gananciaEnElConteo = (total: Centavos, progreso: number): Centavos =>
  Math.round(total * Math.min(1, Math.max(0, progreso)));
