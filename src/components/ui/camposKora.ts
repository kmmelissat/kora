/**
 * El campo de la app, una sola vez (kit de interfaz, sección Campos): 40 px, radio 12, línea fuerte.
 * Hover oscurece el borde, foco lo pone violeta (sin resplandor), error lo pone rojo, desactivado baja a superficie 2.
 */
export const CAMPO_BASE =
  "w-full rounded-lg border border-linea-fuerte bg-superficie text-base text-texto transition-[border-color,background-color] duration-[120ms] ease-kora placeholder:text-texto-3 hover:border-texto-3 focus:border-primary focus:outline-none aria-[invalid=true]:border-error disabled:cursor-not-allowed disabled:border-linea-fuerte disabled:bg-superficie-2 disabled:text-texto-3";

/** Campo de una línea. */
export const CAMPO = `${CAMPO_BASE} h-[40px] px-3`;

/** Campo de varias líneas. */
export const CAMPO_LARGO = `${CAMPO_BASE} px-3 py-2.5`;

/** Contenedor con borde que se comporta como campo (prefijo, sufijo, etiquetas dentro). El foco lo toma el contenedor. */
export const CAMPO_CONTENEDOR =
  "flex items-center gap-2 rounded-lg border border-linea-fuerte bg-superficie text-base text-texto transition-[border-color] duration-[120ms] ease-kora hover:border-texto-3 focus-within:border-primary";

/** Etiqueta y textos de apoyo de un campo. */
export const ETIQUETA_CAMPO = "text-[13px] font-medium text-texto";
export const AYUDA_CAMPO = "text-[12.5px] text-texto-2";
export const ERROR_CAMPO = "text-[12.5px] text-error";
