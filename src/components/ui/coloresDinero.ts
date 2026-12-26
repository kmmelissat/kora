/**
 * Los colores del dinero, en un solo lugar: entra es amarillo (el texto va en verde: el amarillo no se lee sobre blanco), sale es rosa con texto rojo y «otros» (traslados, lo que se anotó sin
 * mover dinero) es celeste neutro. Todo lo que pinta un movimiento (filas, tarjetas, gráfica) sale de aquí.
 */
export const coloresDinero = {
  entra: { fondo: "bg-lima-5 dark:bg-lima-12", texto: "text-exito", barra: "bg-lima-5 dark:bg-lima-12 border border-linea", signo: "+" },
  sale: { fondo: "bg-violeta-6", texto: "text-error", barra: "bg-violeta-6", signo: "−" },
  otros: { fondo: "bg-celeste-3 dark:bg-celeste-12", texto: "text-texto-2", barra: "bg-celeste-9", signo: "" },
} as const;

export type SentidoDinero = keyof typeof coloresDinero;
