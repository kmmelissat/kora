import type { ComponentProps } from "react";
import { Icon, type NombreIcono } from "./Icon";

type Props = { titulo: string; icono?: NombreIcono } & Omit<ComponentProps<"input">, "type" | "className" | "children" | "title">;

/**
 * Una etiqueta que se prende y se apaga ("Aceptas transferencia"). Es un checkbox de verdad (teclado y lectores de pantalla
 * lo entienden). Prendida se tiñe de violeta suave, el borde pasa a violeta y su casilla se llena con un check que entra con un pequeño rebote.
 */
export function OpcionCheck({ titulo, icono, ...input }: Props) {
  return (
    <label className="group inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-lg border border-linea-fuerte bg-superficie transition-[background-color,border-color] duration-[120ms] ease-kora hover:bg-superficie-2 active:bg-superficie-3 has-[:checked]:border-primary has-[:checked]:bg-estado-accion-fondo has-[:focus-visible]:outline-[1.5px] has-[:focus-visible]:outline-offset-1 has-[:focus-visible]:outline-primary has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-45 py-1.5 pr-2.5 pl-3.5">
      <input type="checkbox" className="sr-only" {...input} />
      {icono && <Icon nombre={icono} className="size-5 shrink-0" />}
      <span className="font-medium text-texto">{titulo}</span>
      <span
        aria-hidden="true"
        className="ml-1 flex size-[20px] shrink-0 items-center justify-center rounded-md border-[1.5px] border-linea-fuerte bg-superficie transition-colors duration-[120ms] group-has-[:checked]:border-primary group-has-[:checked]:bg-primary"
      >
        <Icon nombre="check" strokeWidth={3} className="size-[12px] scale-50 text-white opacity-0 transition-[transform,opacity] duration-[180ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] group-has-[:checked]:scale-100 group-has-[:checked]:opacity-100" />
      </span>
    </label>
  );
}
