"use client";

import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

type Pestana = { valor: string; etiqueta: string; etiquetaCorta?: string; href: Route; cantidad?: number };

/**
 * Los estados de una lista como filtro (kit, "Segmentado"): una barra gris (superficie 3) donde la activa se levanta en
 * superficie y el fondo se desliza de una a otra con un resorte. Cada uno es un enlace y la pantalla lee el parámetro en
 * el servidor. Los que están en cero no se muestran, salvo "todos" y el que está elegido.
 */
export function Pestanas({ etiqueta, pestanas, activa }: { etiqueta: string; pestanas: Pestana[]; activa: string }) {
  // El fondo se desliza en cuanto se toca, sin esperar a que el servidor traiga la lista; cuando llega, manda la dirección.
  const [tocada, setTocada] = useState(activa);
  const [vista, setVista] = useState(activa);
  if (activa !== vista) {
    setVista(activa);
    setTocada(activa);
  }
  const visibles = pestanas.filter((p) => p.valor === activa || p.valor === "todos" || p.cantidad === undefined || p.cantidad > 0);
  return (
    <nav
      aria-label={etiqueta}
      className="-mx-4 min-w-0 overflow-x-auto overscroll-x-contain px-4 [scrollbar-width:none] md:mx-0 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
    >
      <Highlight
        value={tocada}
        className="inset-0 rounded-[9px] bg-superficie shadow-xs"
        transition={{ type: "spring", stiffness: 500, damping: 40 }}
      >
        <ul className="flex w-max min-w-full gap-0.5 rounded-xl bg-superficie-3 p-[3px] md:w-fit md:min-w-0">
          {visibles.map((p) => {
            const actual = p.valor === tocada;
            return (
              <HighlightItem key={p.valor} as="li" value={p.valor} className="shrink-0">
                <Link
                  href={p.href}
                  aria-current={p.valor === activa ? "page" : undefined}
                  onClick={() => setTocada(p.valor)}
                  className={`inline-flex h-[30px] items-center gap-1.5 rounded-[9px] px-3.5 text-[13px] font-medium whitespace-nowrap transition-colors duration-[120ms] ease-kora max-md:h-[40px] ${
                    actual ? "text-texto" : "text-texto-2 hover:text-texto"
                  }`}
                >
                  {p.etiquetaCorta ? (
                    <>
                      <span className="md:hidden">{p.etiquetaCorta}</span>
                      <span className="hidden md:inline">{p.etiqueta}</span>
                    </>
                  ) : (
                    p.etiqueta
                  )}
                  {p.cantidad !== undefined && <span className="text-xs font-medium text-texto-3 tabular-nums">{p.cantidad}</span>}
                </Link>
              </HighlightItem>
            );
          })}
        </ul>
      </Highlight>
    </nav>
  );
}
