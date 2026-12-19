// Geometría de la línea de la ganancia de la portada (no es dinero: solo cómo se dibuja la semana).

/** Cuánto se vendió cada día de la semana (de lunes a domingo), en una escala de 0 a 100, solo para dibujar. */
export const DIAS = [34, 52, 28, 61, 45, 70, 100];
export const ANCHO = 268;
export const ALTO = 132;

const redondear = (n: number) => Math.round(n * 10) / 10;

/** Una curva suave (Catmull-Rom pasada a Bézier) por los valores; devuelve el trazo SVG y el último punto. */
export function curva(valores: number[]) {
  const paso = ANCHO / (valores.length - 1);
  const puntos = valores.map((v, i) => [redondear(i * paso), redondear(ALTO - 8 - (v / 100) * (ALTO - 22))] as const);
  let d = `M${puntos[0][0]},${puntos[0][1]}`;
  for (let i = 0; i < puntos.length - 1; i++) {
    const [x0, y0] = puntos[Math.max(0, i - 1)];
    const [x1, y1] = puntos[i];
    const [x2, y2] = puntos[i + 1];
    const [x3, y3] = puntos[Math.min(puntos.length - 1, i + 2)];
    d += ` C${redondear(x1 + (x2 - x0) / 6)},${redondear(y1 + (y2 - y0) / 6)} ${redondear(x2 - (x3 - x1) / 6)},${redondear(y2 - (y3 - y1) / 6)} ${x2},${y2}`;
  }
  return { d, fin: puntos[puntos.length - 1] };
}
