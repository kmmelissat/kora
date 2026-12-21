import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";
import { Icon, type NombreIcono } from "./Icon";

/**
 * El hover de todo botón claro (secundario, suave, de la barra, de solo ícono, el avatar): un mismo tono lila.
 * Si un botón nuevo no usa `Button`, importa esto en vez de inventar su hover.
 */
export const hoverClaro = "transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 hover:bg-primary/10 dark:hover:bg-primary/20";

/** El hover de una fila dentro de un menú o popover: el lila suave de las opciones de `ListaDesplegable`. */
export const hoverFila = "transition-colors hover:bg-primary/10 focus-visible:bg-primary/10";

/** El hover del botón primario (violeta de Kora) y de mango, que es lo mismo. */
export const hoverPrimario = "transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 hover:bg-primary-hover hover:border-primary-hover";

/** El hover de un botón oscuro (tinta), para lo que no es el primario. */
export const hoverOscuro = "transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100 hover:bg-tinta-11 hover:border-tinta-11";

const T0 = "transition-[color,background-color,border-color,transform] duration-150 ease-out active:scale-[0.97] disabled:active:scale-100";

/** Estilo Kora: borde fino, píldora y sin sombra dura; cambia el color de relleno. */
const variantes = {
  primario: `border-primary bg-primary text-primary-foreground ${hoverPrimario}`,
  mango: `border-primary bg-primary text-primary-foreground ${hoverPrimario}`,
  peligro: `border-error bg-error text-white hover:bg-error/90 ${T0}`,
  secundario: `border-linea bg-superficie text-teal-oscuro ${hoverClaro}`,
  /** Para lo que no manda, dentro de una tarjeta. */
  suave: `border-linea bg-superficie text-teal-oscuro ${hoverClaro}`,
} as const;

export type VarianteBoton = keyof typeof variantes;

const tamanos = {
  normal: "h-12 px-6 text-base",
  chico: "h-11 px-4 text-sm",
  /** Los controles de la barra de arriba (fechas, buscador): 42 px, igual que sus botones de ícono. */
  barra: "h-11 px-4 text-[13px]",
} as const;

const base =
  "inline-flex min-w-11 items-center justify-center gap-2 rounded-full border font-medium disabled:opacity-50";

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
