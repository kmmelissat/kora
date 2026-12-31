import type { ComponentProps } from "react";
import { CAMPO_BASE } from "./camposKora";
import { Icon } from "./Icon";

/** Búsqueda Kora con la lupa adentro: el campo del kit (40 px, radio 12) con borde violeta al enfocar. `className` va en el contenedor (ancho, márgenes). */
export function CampoBusqueda({ className = "", ...props }: ComponentProps<"input">) {
  return (
    <div className={`relative ${className}`}>
      <Icon nombre="buscar" className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-texto-3" />
      <input
        type="search"
        className={`${CAMPO_BASE} h-[40px] pr-3 pl-9`}
        {...props}
      />
    </div>
  );
}
