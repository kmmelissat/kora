import type { ComponentProps } from "react";
import { Icon } from "./Icon";

/** Búsqueda Kora con la lupa adentro: borde fino, esquina de 14 px y borde violeta al enfocar. `className` va en el contenedor (ancho, márgenes). */
export function CampoBusqueda({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <div className={`relative ${className}`}>
      <Icon nombre="buscar" className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-texto-2" />
      <input
        type="search"
        className="h-12 w-full rounded-full border border-linea bg-superficie pl-10 pr-4 text-base text-teal-oscuro transition-colors placeholder:text-texto-2/70 focus:border-primary focus:outline-none"
        {...props}
      />
    </div>
  );
}
