"use client";

import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { useId } from "react";

type Opcion<T extends string> = { valor: T; etiqueta: string };

/**
 * Elegir una de pocas opciones sin salir de la pantalla (kit, "Segmentado"): barra gris con la activa levantada en
 * superficie, y el fondo se desliza de una a otra. Son radios de verdad (teclado con flechas, lector de pantalla).
 * `ancho` reparte el espacio en partes iguales; sin él, cada opción mide lo que su texto.
 */
export function Segmentado<T extends string>({
  etiqueta,
  valor,
  opciones,
  alCambiar,
  ancho = false,
  name,
}: {
  etiqueta: string;
  valor: T;
  opciones: readonly Opcion<T>[];
  alCambiar: (valor: T) => void;
  ancho?: boolean;
  name?: string;
}) {
  const grupo = useId();
  return (
    <Highlight value={valor} className="inset-0 rounded-[9px] bg-superficie shadow-xs" transition={{ type: "spring", stiffness: 500, damping: 40 }}>
      <div
        role="radiogroup"
        aria-label={etiqueta}
        className={`gap-0.5 rounded-xl bg-superficie-3 p-[3px] ${ancho ? "grid" : "inline-flex"}`}
        style={ancho ? { gridTemplateColumns: `repeat(${opciones.length}, minmax(0, 1fr))` } : undefined}
      >
        {opciones.map((o) => (
          <HighlightItem key={o.valor} value={o.valor}>
            <label className="block cursor-pointer">
              <input
                type="radio"
                name={name ?? grupo}
                form="sin-formulario"
                checked={o.valor === valor}
                onChange={() => alCambiar(o.valor)}
                className="peer sr-only"
              />
              <span
                className={`flex h-[30px] items-center justify-center rounded-[9px] px-3.5 text-center text-[13px] font-medium whitespace-nowrap transition-colors duration-[120ms] ease-kora peer-focus-visible:outline-[1.5px] peer-focus-visible:outline-offset-1 peer-focus-visible:outline-primary max-md:h-[40px] ${
                  o.valor === valor ? "text-texto" : "text-texto-2 hover:text-texto"
                }`}
              >
                {o.etiqueta}
              </span>
            </label>
          </HighlightItem>
        ))}
      </div>
    </Highlight>
  );
}
