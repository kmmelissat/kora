import type { ComponentProps } from "react";
import { Icon, type NombreIcono } from "./Icon";

type Props = {
  titulo: string;
  ayuda?: string;
  icono?: NombreIcono;
  /** Píldora: una palabra o dos en una fila. Tarjeta: con ícono y una línea de ayuda. */
  forma?: "pildora" | "tarjeta";
} & Omit<ComponentProps<"input">, "type" | "className" | "children" | "title">;

const comun =
  "group cursor-pointer border border-linea bg-superficie transition-[background-color,border-color,box-shadow] duration-150 hover:bg-hover-claro dark:hover:bg-noche-4 has-[:checked]:border-primary has-[:checked]:bg-violeta-2 dark:has-[:checked]:bg-violeta-12 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50";

/**
 * Una opción de "elige una". Es un radio de verdad (teclado y lectores de pantalla lo entienden); se dibuja al estilo Kora:
 * borde fino y esquina suave; al elegirla el borde pasa a violeta, se tiñe de violeta suave y el círculo se llena con un check.
 */
export function OpcionRadio({ titulo, ayuda, icono, forma = "pildora", ...input }: Props) {
  const marca = (
    <span
      aria-hidden="true"
      className="flex size-6 shrink-0 items-center justify-center rounded-full border border-linea bg-superficie transition-colors duration-150 group-has-[:checked]:border-primary group-has-[:checked]:bg-primary"
    >
      <Icon nombre="check" className="size-3.5 text-white opacity-0 transition-opacity duration-150 group-has-[:checked]:opacity-100" />
    </span>
  );

  if (forma === "tarjeta") {
    return (
      <label className={`${comun} flex items-center gap-3 rounded-tarjeta p-4`}>
        <input type="radio" className="sr-only" {...input} />
        {icono && (
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-celeste-4 dark:bg-celeste-12 text-teal-oscuro">
            <Icon nombre={icono} className="size-5" />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold">{titulo}</span>
          {ayuda && <span className="text-sm text-texto-2">{ayuda}</span>}
        </span>
        {marca}
      </label>
    );
  }

  return (
    <label className={`${comun} inline-flex min-h-12 items-center gap-2 rounded-full py-1.5 pl-4 pr-2`}>
      <input type="radio" className="sr-only" {...input} />
      {icono && <Icon nombre={icono} className="size-5 shrink-0" />}
      <span className="font-medium">{titulo}</span>
      <span className="ml-1 flex">{marca}</span>
    </label>
  );
}
