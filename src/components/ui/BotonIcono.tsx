import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";
import { hoverClaro } from "./Button";
import { Icon, type NombreIcono } from "./Icon";

const variantes = {
  secundario: "bg-superficie text-teal-oscuro",
  mango: "bg-chip-amarillo text-teal-oscuro",
  peligro: "bg-error text-white",
  /** Kora: borde fino y esquina de 14 px, para filas de una lista, donde uno por fila no debe competir */
  suave: "bg-superficie text-teal-oscuro",
} as const;

const tamanos = { normal: "size-12", chico: "size-11 md:size-10", barra: "size-[42px]" } as const;

/** Las clases de un botón de ícono, para cuando hace falta algo más adentro (como el punto de avisos de la campana). */
export const estiloBotonIcono = (variante: keyof typeof variantes, tamano: keyof typeof tamanos) =>
  variante === "suave"
    ? `inline-flex ${tamanos[tamano]} shrink-0 items-center justify-center rounded-full border border-linea shadow-xs disabled:opacity-50 ${hoverClaro} ${variantes.suave}`
    : `inline-flex ${tamanos[tamano]} shrink-0 items-center justify-center rounded-full border border-linea shadow-xs transition-[transform,box-shadow] duration-150 ease-out     active:shadow-none disabled:translate-y-0 disabled:opacity-50 disabled:shadow-none ${variante === "secundario" ? hoverClaro : ""} ${variantes[variante]}`;

/** `chico` mide lo mismo que un `Button` chico (el de una tarjeta o una fila). */
type Props = { icono: NombreIcono; etiqueta: string; variante?: keyof typeof variantes; tamano?: keyof typeof tamanos };

/**
 * El botón de solo ícono: siempre redondo, de 48 px (la misma altura que un botón con texto), y con `etiqueta` (lo que lee un lector de pantalla y lo que dice el
 * tooltip). Si lleva texto, es un `Button` con `icono`.
 */
export function BotonIcono({ icono, etiqueta, variante = "secundario", tamano = "normal", ...props }: Props & Omit<ComponentProps<"button">, "children" | "className">) {
  return (
    <button type="button" aria-label={etiqueta} title={etiqueta} className={estiloBotonIcono(variante, tamano)} {...props}>
      <Icon nombre={icono} className="size-5" />
    </button>
  );
}

export function BotonIconoLink<T extends string>({
  icono,
  etiqueta,
  variante = "secundario",
  tamano = "normal",
  ...props
}: Props & Omit<ComponentProps<typeof Link>, "children" | "className" | "href"> & { href: Route<T> }) {
  return (
    <Link aria-label={etiqueta} title={etiqueta} className={estiloBotonIcono(variante, tamano)} {...props}>
      <Icon nombre={icono} className="size-5" />
    </Link>
  );
}
