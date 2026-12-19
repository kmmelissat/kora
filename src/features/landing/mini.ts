// Cuentas chicas de la portada: cuánto se llena una barra y cuántas letras de un texto se han escrito. No es dinero.

/** Cuánto de una barra se llena: `valor` de `maximo`, de 0 a 100. */
export const llenado = (valor: number, maximo: number) => Math.min(100, Math.max(0, Math.round((valor * 100) / maximo)));

/** Cuántos pasos de un recorrido ya se hicieron, de 0 a 100 (el paso `activo` cuenta como hecho). */
export const avance = (activo: number, pasos: number) => llenado(activo, pasos - 1);

/** El texto que se ve cuando se han escrito `letras` caracteres (puede ser fraccionario, como lo da una animación). */
export const tecleado = (texto: string, letras: number) => texto.slice(0, Math.max(0, Math.round(letras)));
