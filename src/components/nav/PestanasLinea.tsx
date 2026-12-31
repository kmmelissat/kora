"use client";

import { Highlight, HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import type { Route } from "next";
import Link from "next/link";
import { useState } from "react";

type Item = { id: string; etiqueta: string; href: Route };

/**
 * Pestañas con línea (kit, "Pestañas"): las secciones de una misma pantalla. La activa va en semibold y su línea violeta de
 * 2 px se desliza de una a otra. Cada una es un enlace; la sección se lee en el servidor. La línea se mueve al tocar, sin
 * esperar a que llegue la sección.
 */
export function PestanasLinea({ etiqueta, items, activa, prefijoId = "tab" }: { etiqueta: string; items: readonly Item[]; activa: string; prefijoId?: string }) {
  const [tocada, setTocada] = useState(activa);
  const [vista, setVista] = useState(activa);
  if (activa !== vista) {
    setVista(activa);
    setTocada(activa);
  }
  return (
    <Highlight
      value={tocada}
      className="inset-x-0 top-auto bottom-0 h-[2px] rounded-full bg-primary"
      transition={{ type: "spring", stiffness: 500, damping: 40 }}
    >
      <div
        role="tablist"
        aria-label={etiqueta}
        className="-mx-4 flex gap-1 overflow-x-auto border-b border-linea px-4 sm:mx-0 sm:px-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((s) => (
          <HighlightItem key={s.id} value={s.id} className="shrink-0">
            <Link
              href={s.href}
              scroll={false}
              role="tab"
              id={`${prefijoId}-${s.id}`}
              aria-selected={tocada === s.id}
              aria-controls={`panel-${s.id}`}
              onClick={() => setTocada(s.id)}
              className="inline-flex h-[40px] items-center whitespace-nowrap px-3.5 text-[14px] font-medium text-texto-2 transition-colors duration-[120ms] ease-kora hover:text-texto aria-selected:font-semibold aria-selected:text-texto"
            >
              {s.etiqueta}
            </Link>
          </HighlightItem>
        ))}
      </div>
    </Highlight>
  );
}
