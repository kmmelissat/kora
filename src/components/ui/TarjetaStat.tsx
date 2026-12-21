import type { Route } from "next";
import Link from "next/link";
import { Icon, type NombreIcono } from "./Icon";

/** El color de la esquina identifica la métrica y es siempre el mismo: es el único toque de color de la tarjeta. */
const TONOS = {
  teal: "bg-turquesa-3 dark:bg-turquesa-12 text-turquesa-11 dark:text-turquesa-7",
  celeste: "bg-celeste-4 dark:bg-celeste-12 text-celeste-11 dark:text-celeste-5",
  ambar: "bg-lima-3 dark:bg-lima-12 text-lima-11 dark:text-lima-7",
  rosa: "bg-violeta-3 dark:bg-violeta-12 text-violeta-11 dark:text-violeta-4",
} as const;

export type TonoStat = keyof typeof TONOS;

export type CambioStat = {
  /** "+2.87%" o "-$12.00" */
  texto: string;
  /** Si mejoró o empeoró: lo decide quien la usa (más gastos, por ejemplo, es un "sube" que está mal) */
  bien: boolean;
  /** Hacia dónde apunta la flecha */
  sube: boolean;
  /** "esta semana" */
  periodo: string;
};

/**
 * La tarjeta con un número grande: título, valor, cómo va contra el período anterior (o una nota) y, en la
 * esquina, un ícono sobre un cuadrito de color suave. Borde fino y sin sombra: se lee, no se toca, salvo que
 * le pases `href` o `alTocar`.
 */
export function TarjetaStat<T extends string>({
  titulo,
  valor,
  icono,
  tono = "teal",
  cambio,
  nota,
  chip,
  href,
  alTocar,
}: {
  titulo: string;
  valor: string | number;
  icono: NombreIcono;
  tono?: TonoStat;
  cambio?: CambioStat;
  /** Una línea de apoyo cuando no hay cambio que comparar */
  nota?: string;
  /** Un aviso de "ojo" junto al número, ámbar como el chip de poco stock */
  chip?: { texto: string };
  /** Sin enlace, la tarjeta solo se lee */
  href?: Route<T>;
  /** Para listas que filtran sin recargar: se hace esto en vez de navegar (el enlace queda para abrirlo en otra pestaña) */
  alTocar?: () => void;
}) {
  const clase = `flex min-w-0 flex-col gap-4 rounded-tarjeta border border-linea bg-superficie p-5 ${href ? "transition-[background-color,transform] duration-150 ease-out active:scale-[0.98] hover:bg-turquesa-3/50 dark:hover:bg-turquesa-12/50" : ""}`;
  const cuerpo = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          <p className="text-texto-2">{titulo}</p>
          {chip && (
            <span className="rounded-full border border-linea bg-lima-10 px-2 py-0.5 text-xs font-bold text-teal-oscuro">{chip.texto}</span>
          )}
        </div>
        <span aria-hidden="true" className={`flex size-12 shrink-0 items-center justify-center rounded-tarjeta ${TONOS[tono]}`}>
          <Icon nombre={icono} className="size-6" />
        </span>
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-3xl font-bold tabular-nums">{valor}</p>
        {cambio ? (
          <p className="flex flex-wrap items-center gap-x-1.5 text-sm">
            <span className={`inline-flex items-center gap-1 font-bold ${cambio.bien ? "text-turquesa-11 dark:text-turquesa-7" : "text-error"}`}>
              <Icon nombre="diagonal" className={`size-4 ${cambio.sube ? "" : "rotate-180"}`} />
              {cambio.texto}
            </span>
            <span className="text-texto-2">{cambio.periodo}</span>
          </p>
        ) : nota ? (
          <p className="text-sm text-texto-2">{nota}</p>
        ) : null}
      </div>
    </>
  );
  return href ? (
    <Link
      href={href}
      className={clase}
      onClick={
        alTocar
          ? (e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
              e.preventDefault();
              alTocar();
            }
          : undefined
      }
    >
      {cuerpo}
    </Link>
  ) : (
    <div className={clase}>{cuerpo}</div>
  );
}
