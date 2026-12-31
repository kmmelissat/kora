import type { Route } from "next";
import Link from "next/link";
import type { ComponentProps } from "react";

import { estiloBoton, type VarianteBoton } from "./Button";

/**
 * Los botones de Vender y la Caja. Ya no tienen estilo propio: usan las mismas clases que `Button` (kit de interfaz, 26 dic),
 * así que alto, peso, hover, pulsado y foco son los mismos en toda la app.
 */
export const estiloBotonKora = (variante: VarianteBoton = "primario", cuadrado = false) =>
  `${estiloBoton(variante)}${cuadrado ? " size-[40px] shrink-0 p-0!" : ""}`;

/** Tarjeta blanca con borde fino y sombra mínima */
export const TARJETA_KORA =
  "rounded-tarjeta border border-linea bg-superficie p-5 shadow-xs";

export function BotonKora({
  variante = "primario",
  soloIcono = false,
  className = "",
  ...props
}: {
  variante?: VarianteBoton;
  soloIcono?: boolean;
} & ComponentProps<"button">) {
  return (
    <button
      {...props}
      className={`${estiloBotonKora(variante, soloIcono)} ${className}`}
    />
  );
}

export function EnlaceKora<T extends string>({
  variante = "secundario",
  className = "",
  ...props
}: { variante?: VarianteBoton } & Omit<
  ComponentProps<typeof Link>,
  "href"
> & { href: Route<T> }) {
  return (
    <Link {...props} className={`${estiloBotonKora(variante)} ${className}`} />
  );
}
