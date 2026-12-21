import type { CSSProperties } from "react";

/**
 * El fondo de un logo que no se subió: un degradado vibrante que sale del nombre, así cada tienda tiene el suyo
 * y siempre es el mismo. El texto encima va en blanco.
 */
export function degradadoLogo(nombre: string): CSSProperties {
  let h = 0;
  for (const c of nombre.trim().toLowerCase()) h = (h * 31 + c.charCodeAt(0)) % 360_000;
  const a = h % 360;
  const b = (a + 40 + (h % 50)) % 360;
  return { backgroundImage: `linear-gradient(135deg, hsl(${a} 85% 52%), hsl(${b} 90% 48%))` };
}
