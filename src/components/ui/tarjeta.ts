/** Borde fino y radio grande: lo que comparten todas las tarjetas de Kora. */
export const TARJETA_BASE = "min-w-0 rounded-tarjeta border border-linea";
/** Las tarjetas protagonistas (Inicio, detalle del pedido) comparten borde, radio y relleno: solo cambia el color de fondo. */
export const TARJETA = `${TARJETA_BASE} p-5`;

/** Es la misma tarjeta que `TARJETA`: una sola forma (borde fino, sin sombra). Se conserva el nombre para no tocar quienes la importan. */
export const TARJETA_KORA = `${TARJETA} bg-superficie`;
