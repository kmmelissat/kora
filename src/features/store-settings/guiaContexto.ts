/**
 * El texto "Sobre tu tienda" es una línea por tema ("Vendo …", "Mis clientes son …").
 * La guía de Ajustes lee y escribe esas líneas; el texto sigue siendo la única fuente de verdad.
 */

const marca = (inicio: string) => inicio.trim();

const sinPunto = (t: string) => t.trim().replace(/[.\s]+$/, "");

/** Línea del texto que empieza con el inicio del tema, y lo que la persona escribió después. */
export function respuestaDeTema(texto: string, inicio: string): string | null {
  const m = marca(inicio);
  for (const linea of texto.split("\n")) {
    const l = linea.trimStart();
    if (l.toLowerCase().startsWith(m.toLowerCase())) return sinPunto(l.slice(m.length));
  }
  return null;
}

/** Pone o reemplaza la línea del tema. Una respuesta vacía la quita. Respeta el máximo de letras. */
export function ponerTema(texto: string, inicio: string, respuesta: string, max: number): string {
  const m = marca(inicio);
  const limpio = sinPunto(respuesta);
  const lineas = texto.split("\n");
  const indice = lineas.findIndex((l) => l.trimStart().toLowerCase().startsWith(m.toLowerCase()));
  const nueva = limpio ? `${m} ${limpio}.` : null;
  if (indice >= 0) {
    if (nueva) lineas[indice] = nueva;
    else lineas.splice(indice, 1);
  } else if (nueva) {
    const ultima = lineas.length - 1;
    if (lineas[ultima]?.trim() === "") lineas[ultima] = nueva;
    else lineas.push(nueva);
  }
  return lineas.join("\n").slice(0, max);
}

/** Cuántos de los temas ya tienen respuesta. */
export function temasContestados(texto: string, inicios: string[]): number {
  return inicios.filter((i) => (respuestaDeTema(texto, i) ?? "") !== "").length;
}
