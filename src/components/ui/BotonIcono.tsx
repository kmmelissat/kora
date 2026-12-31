import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";
import { hoverClaro } from "./Button";
import { Icon, type NombreIcono } from "./Icon";

const variantes = {
  secundario: "bg-superficie text-texto",
  mango: "bg-estado-aviso-fondo  text-teal-oscuro",
  peligro: "bg-error text-white",
  /** Kora: borde fino y esquina de 12 px, para filas de una lista, donde uno por fila no debe competir */
  suave: "bg-superficie text-texto",
} as const;

/** 40 px normal y de la barra, 32 px chico (igual que un `Button`). En el celular el chico sube a 40 px. */
const tamanos = { normal: "size-[40px]", chico: "size-[32px] max-md:size-[40px] rounded-md!", barra: "size-[40px]" } as const;

/** Las clases de un botón de ícono, para cuando hace falta algo más adentro (como el punto de avisos de la campana). */
export const estiloBotonIcono = (variante: keyof typeof variantes, tamano: keyof typeof tamanos) =>
  variante === "suave"
    ? `inline-flex ${tamanos[tamano]} shrink-0 items-center justify-center rounded-lg border border-linea-fuerte disabled:opacity-45 ${hoverClaro} ${variantes.suave}`
    : `inline-flex ${tamanos[tamano]} shrink-0 items-center justify-center rounded-lg border border-linea-fuerte disabled:opacity-45 ${variante === "secundario" ? hoverClaro : "transition-[color,background-color,border-color,transform] duration-[120ms] ease-kora active:scale-[0.98] disabled:active:scale-100"} ${variantes[variante]}`;

/** `chico` mide lo mismo que un `Button` chico (el de una tarjeta o una fila). */
type Props = { icono: NombreIcono; etiqueta: string; variante?: keyof typeof variantes; tamano?: keyof typeof tamanos };

/**
 * El botón de solo ícono: esquina de 12 px, de 48 px (la misma altura que un botón con texto), y con `etiqueta` (lo que lee un lector de pantalla y lo que dice el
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
