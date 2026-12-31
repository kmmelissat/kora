"use client";

import type { Route } from "next";
import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type KeyboardEvent as TeclaReact } from "react";
import { hoverFila } from "./Button";
import { Icon, type NombreIcono } from "./Icon";

export type AccionMenu = { etiqueta: string; icono: NombreIcono } & ({ href: Route } | { alElegir: () => void });

/**
 * Las acciones que no se usan siempre, guardadas en un cuadrito "⋯" para no llenar la pantalla de botones.
 * Se cierra al elegir, con Escape o tocando afuera. En el celular es una hoja, para que no se salga de la pantalla.
 */
export function MenuAcciones({ etiqueta, acciones, conTexto = false }: { etiqueta: string; acciones: AccionMenu[]; /** El botón dice su nombre (y lleva flecha) en vez de ser un «⋯» */ conTexto?: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    if (!abierto) return;
    caja.current?.querySelector<HTMLElement>("[role=menuitem]")?.focus();
    const afuera = (e: PointerEvent) => {
      if (!caja.current?.contains(e.target as Node)) setAbierto(false);
    };
    const tecla = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setAbierto(false);
      boton.current?.focus();
    };
    document.addEventListener("pointerdown", afuera);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("pointerdown", afuera);
      document.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  // Flechas arriba y abajo para moverse entre las opciones
  function mover(e: TeclaReact<HTMLDivElement>) {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const items = [...(caja.current?.querySelectorAll<HTMLElement>("[role=menuitem]") ?? [])];
    const i = items.indexOf(document.activeElement as HTMLElement);
    items[(i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length]?.focus();
  }

  const claseItem = `flex min-h-[40px] w-full items-center gap-3 rounded-lg px-3 text-left text-base font-medium text-texto ${hoverFila}`;

  return (
    <div ref={caja} className="relative">
      <button
        ref={boton}
        type="button"
        aria-label={etiqueta}
        title={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={id}
        onClick={() => setAbierto((a) => !a)}
        className={`flex h-[40px] shrink-0 items-center justify-center gap-2 rounded-lg border border-linea-fuerte bg-superficie text-texto transition-[color,background-color,border-color,transform] duration-[120ms] ease-kora hover:bg-superficie-2 focus-visible:border-primary focus-visible:outline-none active:scale-[0.98] active:bg-superficie-3 aria-expanded:bg-superficie-3 ${conTexto ? "px-4 text-base font-semibold" : "w-[40px]"}`}
      >
        {conTexto ? (
          <>
            {etiqueta}
            <Icon nombre="flecha" className="size-4 text-texto-2" />
          </>
        ) : (
          <Icon nombre="mas_opciones" className="size-5" />
        )}
      </button>
      <AnimatePresence>
      {abierto && (
        <>
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-40 bg-black/40 md:hidden"
            onClick={() => setAbierto(false)}
          />
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.16, ease: [0.2, 0.7, 0.2, 1] }}
            id={id}
            role="menu"
            aria-label={etiqueta}
            onKeyDown={mover}
            className="fixed inset-x-4 bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] z-50 flex max-h-[min(20rem,calc(100dvh-8rem))] w-auto flex-col gap-0.5 overflow-y-auto rounded-xl border border-linea bg-superficie p-1 shadow-menu md:absolute md:inset-x-auto md:bottom-auto md:right-0 md:top-full md:z-30 md:mt-2 md:max-h-none md:w-60"
          >
            {acciones.map((a) =>
              "href" in a ? (
                <Link key={a.etiqueta} href={a.href} role="menuitem" className={claseItem} onClick={() => setAbierto(false)}>
                  <Icon nombre={a.icono} className="size-5 shrink-0 text-texto-2" />
                  {a.etiqueta}
                </Link>
              ) : (
                <button
                  key={a.etiqueta}
                  type="button"
                  role="menuitem"
                  className={claseItem}
                  onClick={() => {
                    setAbierto(false);
                    a.alElegir();
                  }}
                >
                  <Icon nombre={a.icono} className="size-5 shrink-0 text-texto-2" />
                  {a.etiqueta}
                </button>
              ),
            )}
          </motion.div>
        </>
      )}
      </AnimatePresence>
    </div>
  );
}
