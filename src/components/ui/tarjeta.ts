/** Borde fino y radio grande: lo que comparten todas las tarjetas de Kora. */
export const TARJETA_BASE = "min-w-0 rounded-3xl border border-linea shadow-xs";
/** Las tarjetas protagonistas (Inicio, detalle del pedido) comparten borde, radio y relleno: solo cambia el color de fondo. */
export const TARJETA = `${TARJETA_BASE} p-5`;

/** La tarjeta del look de Kora (la misma de Inicio): sin borde en claro, sombra mínima. */
export const TARJETA_KORA =
  "rounded-[24px] bg-card p-5 shadow-[0_1px_2px_rgb(14_31_43/0.05),0_4px_16px_rgb(14_31_43/0.04)] dark:border dark:border-border";
