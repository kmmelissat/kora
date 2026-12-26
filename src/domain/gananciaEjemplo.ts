import type { Centavos } from "./dinero";

/**
 * Los montos de ejemplo de la landing: ventas menos costos y gastos es la ganancia. No son datos de nadie;
 * viven aquí para que las pantallas no calculen (kora/montos-en-dominio) y para que sumen siempre.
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

/** La chaqueta de ejemplo: lo que cobras, lo que te costó y lo que ganas por unidad. */
export const PRODUCTO_EJEMPLO = { precio: 2_500 as Centavos, costo: 1_400 as Centavos, ganancia: 2_500 - 1_400 } as const;

/** Cuánto va del conteo de la ganancia cuando la animación lleva `progreso` (de 0 a 1), en centavos enteros. */
export const gananciaEnElConteo = (total: Centavos, progreso: number): Centavos =>
  Math.round(total * Math.min(1, Math.max(0, progreso)));

/** El pedido de ejemplo de la portada: un bolso con envío que se cobra en dos abonos. Todo en centavos. */
const PRODUCTO_PEDIDO: Centavos = 3_800;
const ENVIO_PEDIDO: Centavos = 300;
const ABONO_1: Centavos = 2_000;
export const PEDIDO_EJEMPLO = {
  producto: PRODUCTO_PEDIDO,
  envio: ENVIO_PEDIDO,
  total: PRODUCTO_PEDIDO + ENVIO_PEDIDO,
  abono1: ABONO_1,
  /** Lo que falta después del primer abono: el segundo lo salda */
  abono2: PRODUCTO_PEDIDO + ENVIO_PEDIDO - ABONO_1,
} as const;

/** El mismo bolso visto por dentro: de lo que cobras, cuánto es costo, envío y empaque, y cuánto te queda. */
const PRECIO_BOLSO: Centavos = 3_800;
const COSTO_BOLSO: Centavos = 2_200;
const ENVIO_BOLSO: Centavos = 300;
const EMPAQUE_BOLSO: Centavos = 100;
export const BOLSO_EJEMPLO = {
  precio: PRECIO_BOLSO,
  costo: COSTO_BOLSO,
  envio: ENVIO_BOLSO,
  empaque: EMPAQUE_BOLSO,
  ganancia: PRECIO_BOLSO - COSTO_BOLSO - ENVIO_BOLSO - EMPAQUE_BOLSO,
} as const;
/** Qué parte del precio del bolso es ganancia, en porcentaje entero (12 de 38 → 32). */
export const MARGEN_BOLSO_EJEMPLO = Math.round((BOLSO_EJEMPLO.ganancia / BOLSO_EJEMPLO.precio) * 100);

/** Lo que dejó cada producto en el mes de ejemplo, de mayor a menor. */
export const RANKING_EJEMPLO = [
  { producto: "Bolso de cuero", ganancia: 9_600 as Centavos },
  { producto: "Zapatillas", ganancia: 8_800 as Centavos },
  { producto: "Vela de soya", ganancia: 7_400 as Centavos },
  { producto: "Taza floral", ganancia: 6_200 as Centavos },
  { producto: "Lip gloss", ganancia: 5_200 as Centavos },
  { producto: "Gorra beige", ganancia: 4_000 as Centavos },
] as const;
/** Las ventas del mes de ejemplo, semana por semana. */
export const SEMANAS_EJEMPLO = [28_000, 31_000, 36_000, 29_000] as Centavos[];
export const MES_EJEMPLO = {
  /** Ventas del mes y lo que costaron los productos más los gastos; la diferencia es la ganancia del ranking */
  ventas: 124_000 as Centavos,
  costosYGastos: 82_800 as Centavos,
  ganancia: RANKING_EJEMPLO.reduce((suma, p) => suma + p.ganancia, 0) as Centavos,
  /** El balance de ejemplo: dinero en cuentas, por cobrar e inventario */
  dinero: 186_000 as Centavos,
  porCobrar: 21_400 as Centavos,
  inventario: 243_000 as Centavos,
} as const;
