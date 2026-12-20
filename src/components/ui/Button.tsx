import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";
import { Icon, type NombreIcono } from "./Icon";

/**
 * El hover de todo botón claro (secundario, suave, de la barra, de solo ícono, el avatar): un mismo tono lila.
 * Si un botón nuevo no usa `Button`, importa esto en vez de inventar su hover.
 */
export const hoverClaro = "transition-colors hover:bg-hover-claro dark:hover:bg-noche-4";

/** El hover de todo botón oscuro (primario y mango): un solo tono. */
export const hoverOscuro = "transition-colors hover:bg-tinta-11 hover:border-tinta-11";

/** Estilo Kora: borde fino, píldora y sin sombra dura; cambia el color de relleno. */
const variantes = {
  primario: `border-teal-oscuro bg-teal-oscuro text-white ${hoverOscuro}`,
  mango: `border-teal-oscuro bg-teal-oscuro text-white ${hoverOscuro}`,
  peligro: "border-error bg-error text-white hover:bg-error/90",
  secundario: `border-linea bg-superficie text-teal-oscuro shadow-xs ${hoverClaro}`,
  /** Para lo que no manda, dentro de una tarjeta. */
  suave: `border-linea bg-superficie text-teal-oscuro shadow-xs ${hoverClaro}`,
} as const;

export type VarianteBoton = keyof typeof variantes;

const tamanos = {
  normal: "h-12 px-6 text-base",
  chico: "h-11 px-4 text-sm md:h-10",
  /** Los controles de la barra de arriba (fechas, buscador): 42 px, igual que sus botones de ícono. */
  barra: "h-[42px] px-4 text-[13px]",
} as const;

const base =
  "inline-flex min-w-11 items-center justify-center gap-2 rounded-full border font-medium transition-colors duration-150 disabled:opacity-50";

/** Las clases de un botón de la marca, para lo que no es un <button> ni un enlace (por ejemplo, el que abre una ventana). */
export const estiloBoton = (variante: VarianteBoton = "primario", tamano: keyof typeof tamanos = "normal") =>
  `${base} ${tamanos[tamano]} ${variantes[variante]}`;

/** `chico` es para botones dentro de una tarjeta o una fila; en el celular se queda en 44 px. */
type Props = { variante?: VarianteBoton; tamano?: keyof typeof tamanos; icono?: NombreIcono };

export function Button({
  variante = "primario",
  tamano = "normal",
  icono,
  className = "",
  children,
  ...props
}: Props & ComponentProps<"button">) {
  return (
    <button className={`${estiloBoton(variante, tamano)} ${className}`} {...props}>
      {icono && <Icon nombre={icono} className="size-5 shrink-0" />}
      {children}
    </button>
  );
}

export function ButtonLink<T extends string>({
  variante = "primario",
  tamano = "normal",
  icono,
  className = "",
  children,
  ...props
}: Props & Omit<ComponentProps<typeof Link>, "href"> & { href: Route<T> }) {
  return (
    <Link className={`${estiloBoton(variante, tamano)} ${className}`} {...props}>
      {icono && <Icon nombre={icono} className="size-5 shrink-0" />}
      {children}
    </Link>
  );
}
