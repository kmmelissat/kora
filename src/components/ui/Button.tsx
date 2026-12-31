import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";
import { Icon, type NombreIcono } from "./Icon";

/** Movimiento del kit: 120 ms para color y pulsado, con la curva de salida suave. */
const T0 = "transition-[color,background-color,border-color,transform] duration-[120ms] ease-kora active:scale-[0.98] disabled:active:scale-100";

/**
 * El hover de todo botón claro (secundario, de la barra, de solo ícono, el avatar): un escalón de superficie al pasar el cursor
 * y dos al pulsar. Si un botón nuevo no usa `Button`, importa esto en vez de inventar su hover.
 */
export const hoverClaro = `${T0} hover:bg-superficie-2 active:bg-superficie-3`;

/** El hover de una fila dentro de un menú o popover: un escalón de superficie. */
export const hoverFila = "transition-colors duration-[120ms] hover:bg-superficie-2 focus-visible:bg-superficie-2 active:bg-superficie-3";

/** El hover del botón primario (violeta de Kora) y de mango, que es lo mismo. */
export const hoverPrimario = `${T0} hover:bg-primary-hover hover:border-primary-hover active:bg-primary-active active:border-primary-active`;

/** El hover de un botón oscuro (tinta), para lo que no es el primario. */
export const hoverOscuro = `${T0} hover:bg-tinta-11 hover:border-tinta-11`;

/**
 * Cuatro variantes del kit (public/diseno.html) más dos de apoyo:
 * primario (la acción de la pantalla; solo uno), secundario (borde), texto (violeta sin fondo) y peligro (lleno, solo en la
 * confirmación final). `eliminar` es el secundario con texto rojo, para el botón que abre esa confirmación.
 */
const variantes = {
  primario: `border-primary bg-primary text-primary-foreground ${hoverPrimario}`,
  mango: `border-primary bg-primary text-primary-foreground ${hoverPrimario}`,
  peligro: `border-error bg-error text-white hover:bg-error/90 active:bg-error/80 ${T0}`,
  secundario: `border-linea-fuerte bg-superficie text-texto focus-visible:border-primary focus-visible:outline-none ${hoverClaro}`,
  /** Para lo que no manda, dentro de una tarjeta. Igual que el secundario. */
  suave: `border-linea-fuerte bg-superficie text-texto focus-visible:border-primary focus-visible:outline-none ${hoverClaro}`,
  texto: `border-transparent bg-transparent text-primary px-2! hover:bg-primary/10 active:bg-primary/15  ${T0}`,
  eliminar: `border-linea-fuerte bg-superficie text-error focus-visible:border-primary focus-visible:outline-none hover:bg-error/10 active:bg-error/15 ${T0}`,
} as const;

export type VarianteBoton = keyof typeof variantes;

/** 40 px normal, 32 px chico y 48 px grande (el cobro). En el celular el chico sube a 40 px para poder tocarlo. */
const tamanos = {
  normal: "h-[40px] px-4 text-sm",
  chico: "h-[32px] max-md:h-[40px] rounded-md! px-3 text-[13px]",
  grande: "h-[48px] px-[22px] text-[15px]",
  /** Los controles de la barra de arriba (fechas, buscador): 40 px, igual que sus botones de ícono. */
  barra: "h-[40px] px-4 text-[13px]",
} as const;

const base =
  "relative inline-flex min-w-[32px] items-center justify-center gap-2 rounded-lg border font-semibold select-none disabled:cursor-not-allowed disabled:opacity-45";

/** Las clases de un botón de la marca, para lo que no es un <button> ni un enlace (por ejemplo, el que abre una ventana). */
export const estiloBoton = (variante: VarianteBoton = "primario", tamano: keyof typeof tamanos = "normal") =>
  `${base} ${tamanos[tamano]} ${variantes[variante]}`;

/** `chico` es para botones dentro de una tarjeta o una fila; en el celular se queda en 44 px. */
type Props = { variante?: VarianteBoton; tamano?: keyof typeof tamanos; icono?: NombreIcono };

/** La ruedita de un botón recién pulsado: lo único donde se usa una ruedita (lo demás carga con esqueletos). */
const Rueda = () => <span aria-hidden className="absolute size-4 animate-spin rounded-full border-2 border-current/30 border-t-current" />;

export function Button({
  variante = "primario",
  tamano = "normal",
  icono,
  cargando = false,
  className = "",
  children,
  disabled,
  ...props
}: Props & { cargando?: boolean } & ComponentProps<"button">) {
  return (
    <button
      className={`${estiloBoton(variante, tamano)} ${cargando ? "pointer-events-none" : ""} ${className}`}
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      {...props}
    >
      {cargando && <Rueda />}
      <span className={cargando ? "invisible inline-flex items-center gap-2" : "contents"}>
        {icono && <Icon nombre={icono} className="size-4 shrink-0" />}
        {children}
      </span>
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
      {icono && <Icon nombre={icono} className="size-4 shrink-0" />}
      {children}
    </Link>
  );
}
