import type { ComponentProps } from "react";
import { RADIO_DENTRO, TARJETA_BASE, type RellenoDeTarjeta } from "./tarjeta";

/** Plano: borde fino, para lo que se lee. Tarjeta: el contenido principal. Interactivo: lo que se toca (se aclara al pasar el mouse). */
const niveles = {
  plano: "min-w-0 rounded-tarjeta border border-linea",
  tarjeta: TARJETA_BASE,
  interactivo: `${TARJETA_BASE} transition-[border-color,box-shadow,transform] duration-[120ms] ease-kora hover:border-linea-fuerte hover:shadow-menu active:scale-[0.995]`,
} as const;

/** Blanca de base; aviso y error solo cuando la tarjeta avisa algo. */
const tonos = {
  neutra: "bg-superficie",
  /** Lo principal de la pantalla o una celebración: una sola por pantalla. */
  marca: "bg-primary text-primary-foreground",
  aviso: "border-transparent bg-estado-aviso-fondo text-estado-aviso-texto",
  error: "border-transparent bg-estado-error-fondo text-estado-error-texto",
} as const;

type Props = {
  nivel?: keyof typeof niveles;
  tono?: keyof typeof tonos;
  /** Si va dentro de otra tarjeta: el relleno de esa tarjeta. Su radio pasa a ser el de afuera menos ese relleno (esquinas concéntricas). */
  dentroDe?: RellenoDeTarjeta;
};

/**
 * La tarjeta de la marca. Trae fondo y relleno (16 px en celular, 20 px en escritorio); el fondo sale de `tono` y
 * ambos se pueden cambiar pasando su propia clase (`bg-*`, `p-*`): así no chocan dos clases del mismo tipo.
 */
export function Card({ nivel = "tarjeta", tono = "neutra", dentroDe, className = "", ...props }: Props & ComponentProps<"div">) {
  return <div className={estiloCard({ nivel, tono, dentroDe, className })} {...props} />;
}

/** Las clases de una tarjeta, para lo que no es un <div> (por ejemplo, una tarjeta que es un enlace). */
export function estiloCard({ nivel = "tarjeta", tono = "neutra", dentroDe, className = "" }: Props & { className?: string } = {}) {
  const fondo = /(^|\s)bg-/.test(className) ? "" : tonos[tono];
  const relleno = /(^|\s)p-/.test(className) ? "" : "p-4 md:p-5";
  const base = dentroDe ? niveles[nivel].replace("rounded-tarjeta", RADIO_DENTRO[dentroDe]) : niveles[nivel];
  return `${base} ${fondo} ${relleno} ${className}`;
}
