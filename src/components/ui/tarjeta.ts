/** Radio grande y sombra suave (en claro); en oscuro, donde la sombra no se ve, borde fino: lo que comparten todas las tarjetas de Kora. */
export const TARJETA_BASE = "min-w-0 rounded-tarjeta border border-transparent shadow-tarjeta dark:border-linea";
/**
 * Regla de las esquinas: lo que va dentro de una tarjeta lleva el radio de la tarjeta menos el relleno de esa tarjeta, así
 * las esquinas quedan concéntricas y no se ven chocar. Se elige según el relleno de la tarjeta de afuera.
 */
export const RADIO_DENTRO = {
  "p-3": "rounded-[calc(var(--radius-tarjeta)-0.75rem)]",
  "p-4": "rounded-[calc(var(--radius-tarjeta)-1rem)]",
  "p-5": "rounded-[calc(var(--radius-tarjeta)-1.25rem)]",
  "p-3 md:p-4": "rounded-[calc(var(--radius-tarjeta)-0.75rem)] md:rounded-[calc(var(--radius-tarjeta)-1rem)]",
  /** El relleno que trae `Card` si no se le pasa otro */
  "p-4 md:p-5": "rounded-[calc(var(--radius-tarjeta)-1rem)] md:rounded-[calc(var(--radius-tarjeta)-1.25rem)]",
} as const;
export type RellenoDeTarjeta = keyof typeof RADIO_DENTRO;

/** Las tarjetas protagonistas (Inicio, detalle del pedido) comparten borde, radio y relleno: solo cambia el color de fondo. */
export const TARJETA = `${TARJETA_BASE} p-5`;

/** Es la misma tarjeta que `TARJETA`: una sola forma (sombra suave en claro, borde fino en oscuro). Se conserva el nombre para no tocar quienes la importan. */
export const TARJETA_KORA = `${TARJETA} bg-superficie`;
