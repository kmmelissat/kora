type Dibujo = "moneda" | "saludo" | "senala" | "corriendo";

/** Qué pose de Kori (public/kora) reemplaza a cada dibujo anterior. */
export const POSES = {
  asoma: "saludo",
  calculadora: "senala",
  caja: "moneda",
  celular: "corriendo",
  moneda: "moneda",
  saluda: "saludo",
  thumbsup: "senala",
} as const satisfies Record<string, Dibujo>;

export type NombrePose = keyof typeof POSES;

/** Kori, siempre con sus colores. En oscuro lleva un contorno claro fino (sus extremidades son tinta y se perderían). Se dimensiona con el ancho en `className`. */
export function PoseKori({ nombre, className = "w-24" }: { nombre: NombrePose; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/kora/kori-${POSES[nombre]}.svg`} alt="" aria-hidden="true" className={`kori-contorno block aspect-square object-contain ${className}`} />;
}
