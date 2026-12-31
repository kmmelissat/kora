/**
 * La cuenta del recorte cuadrado. La foto se mide en píxeles de la imagen (w × h); el visor es un cuadrado de `L` píxeles;
 * `s` es cuántos píxeles del visor ocupa cada píxel de la foto, y (x, y) cuánto se corrió el centro de la foto respecto al
 * centro del visor. Todo lo que se ve en el visor es lo que sale en la foto recortada.
 */

/** La escala que llena el cuadrado sin dejar bordes (se pierde lo que sobra de un lado). */
export const escalaQueLlena = (w: number, h: number, L: number): number => Math.max(L / w, L / h);

/** La escala que deja la foto entera dentro del cuadrado (sobra espacio, que se rellena de blanco). */
export const escalaEntera = (w: number, h: number, L: number): number => Math.min(L / w, L / h);

const entre = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Mantiene la foto dentro del visor: si es más grande que el cuadrado no deja huecos; si es más chica queda centrada. */
export function limitarDesplazo(w: number, h: number, L: number, s: number, x: number, y: number): { x: number; y: number } {
  const maxX = Math.max(0, (w * s - L) / 2);
  const maxY = Math.max(0, (h * s - L) / 2);
  // «+ 0» vuelve +0 un -0, que llegaría al estilo como "-0px"
  return { x: entre(x, -maxX, maxX) + 0, y: entre(y, -maxY, maxY) + 0 };
}

/** Dónde cae la foto dentro de un lienzo cuadrado de `lado` píxeles, con el mismo encuadre que ve la persona en el visor. */
export function destinoEnLienzo(w: number, h: number, L: number, s: number, x: number, y: number, lado: number) {
  const k = lado / L;
  const dw = w * s * k;
  const dh = h * s * k;
  return { dx: lado / 2 + x * k - dw / 2, dy: lado / 2 + y * k - dh / 2, dw, dh };
}

/** Recorta la foto con el encuadre elegido y la devuelve como un archivo cuadrado (lo que sobra va en blanco). */
export async function recortarArchivo(
  archivo: File,
  imagen: CanvasImageSource,
  medidas: { w: number; h: number; L: number; s: number; x: number; y: number },
  lado = 1080,
): Promise<File> {
  const lienzo = document.createElement("canvas");
  lienzo.width = lado;
  lienzo.height = lado;
  const ctx = lienzo.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, lado, lado);
  ctx.imageSmoothingQuality = "high";
  const { dx, dy, dw, dh } = destinoEnLienzo(medidas.w, medidas.h, medidas.L, medidas.s, medidas.x, medidas.y, lado);
  ctx.drawImage(imagen, dx, dy, dw, dh);
  const blob = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, "image/jpeg", 0.95));
  if (!blob) throw new Error("No se pudo recortar");
  const base = archivo.name.replace(/\.[^.]+$/, "") || "foto";
  return new File([blob], `${base}.jpg`, { type: "image/jpeg" });
}
