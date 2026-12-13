export type PoseKori = "moneda" | "saludo" | "senala" | "corriendo";

/** Qué pose de Kori (public/kora) reemplaza a cada dibujo anterior. */
export const MONITOS = {
  asoma: "saludo",
  calculadora: "senala",
  caja: "moneda",
  celular: "corriendo",
  moneda: "moneda",
  saluda: "saludo",
  thumbsup: "senala",
} as const satisfies Record<string, PoseKori>;

/** Kori, siempre con sus colores. Se dimensiona con el ancho en `className`. */
export function Monito({ nombre, className = "w-24" }: { nombre: keyof typeof MONITOS; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/kora/kori-${MONITOS[nombre]}.svg`} alt="" aria-hidden="true" className={`block aspect-square object-contain ${className}`} />;
}
