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
  "group cursor-pointer border border-linea-fuerte bg-superficie transition-[background-color,border-color] duration-[120ms] ease-kora hover:bg-superficie-2 active:bg-superficie-3 has-[:checked]:border-primary has-[:checked]:bg-estado-accion-fondo has-[:focus-visible]:outline-[1.5px] has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45";

/**
 * Una opción de "elige una". Es un radio de verdad (teclado y lectores de pantalla lo entienden); se dibuja al estilo Kora:
 * borde fino y esquina suave; al elegirla el borde pasa a violeta, se tiñe de violeta suave y el círculo se llena con un check.
 */
export function OpcionRadio({ titulo, ayuda, icono, forma = "pildora", ...input }: Props) {
  const marca = (
    <span
      aria-hidden="true"
      className="flex size-[20px] shrink-0 items-center justify-center rounded-full border-[1.5px] border-linea-fuerte bg-superficie transition-colors duration-[120ms] group-has-[:checked]:border-primary group-has-[:checked]:bg-primary"
    >
      <span className="size-[8px] scale-0 rounded-full bg-white transition-transform duration-[180ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-has-[:checked]:scale-100" />
    </span>
  );

  if (forma === "tarjeta") {
    return (
      <label className={`${comun} flex items-center gap-3 rounded-tarjeta p-4`}>
        <input type="radio" className="sr-only" {...input} />
        {icono && (
          <span aria-hidden="true" className="flex size-10 shrink-0 items-center justify-center rounded-full bg-superficie-3 text-texto">
            <Icon nombre={icono} className="size-5" />
          </span>
        )}
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="font-semibold text-texto">{titulo}</span>
          {ayuda && <span className="text-sm text-texto-2">{ayuda}</span>}
        </span>
        {marca}
      </label>
    );
  }

  return (
    <label className={`${comun} inline-flex min-h-[40px] items-center gap-2 rounded-full py-1.5 pr-2.5 pl-3.5`}>
      <input type="radio" className="sr-only" {...input} />
      {icono && <Icon nombre={icono} className="size-5 shrink-0" />}
      <span className="font-medium text-texto">{titulo}</span>
      <span className="ml-1 flex">{marca}</span>
    </label>
  );
}
