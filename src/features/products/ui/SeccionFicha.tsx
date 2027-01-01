"use client";

import { useState, useSyncExternalStore, type ReactNode } from "react";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";
import { ChipKori } from "./campos";

const r = textos.productos.form.bloques.resumen;

const PANTALLA_CHICA = "(max-width: 1023px)";
const avisarCambio = (cb: () => void) => {
  const m = window.matchMedia(PANTALLA_CHICA);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};
const enPantallaChica = () => window.matchMedia(PANTALLA_CHICA).matches;

/** Si la pantalla es de celular o tableta: ahí la ficha va en una sola columna */
export const useEnPantallaChica = () => useSyncExternalStore(avisarCambio, enPantallaChica, () => false);

/**
 * Una sección de la ficha de producto: una tarjeta con su título, una línea de apoyo y, a la derecha, un lugar para un
 * interruptor o una etiqueta. Todas las secciones se ven igual, así que la ficha no depende de cómo las arme cada pantalla.
 *
 * En el celular, las secciones con `resumen` se pliegan: el título dice en una línea cómo va (por ejemplo «12 unidades») y
 * se abre con un toque. En la computadora siempre está todo a la vista. El contenido plegado sigue en el formulario, así
 * que lo escrito no se pierde al guardar.
 */
export function SeccionFicha({
  titulo,
  ayuda,
  derecha,
  kori = false,
  resumen,
  abrir = false,
  children,
  className = "",
  plana = false,
}: {
  titulo: string;
  ayuda?: string;
  derecha?: ReactNode;
  /** Kori llenó algo de esta sección: se marca para que se note qué revisar */
  kori?: boolean;
  /** Cómo va la sección, en una línea. Con esto se pliega en el celular */
  resumen?: string;
  /** Fuerza la sección abierta en el celular (hay un error, o Kori llenó algo ahí) */
  abrir?: boolean;
  children: ReactNode;
  className?: string;
  /** Sin tarjeta propia: es una parte de otra tarjeta (por ejemplo Precio y costo). El título baja a un nivel menor */
  plana?: boolean;
}) {
  const chica = useEnPantallaChica();
  const [manual, setManual] = useState<boolean | null>(null);
  const plegable = chica && resumen !== undefined;
  const abierta = !plegable || (manual ?? abrir);

  const encabezado = (
    <>
      {plana ? (
        <h3 className="flex flex-wrap items-center gap-2 text-base font-semibold leading-tight">
          {titulo}
          {kori && <ChipKori />}
        </h3>
      ) : (
        <h2 className="flex flex-wrap items-center gap-2 text-lg font-semibold leading-tight">
          {titulo}
          {kori && <ChipKori />}
        </h2>
      )}
      {plegable && !abierta ? (
        <p className="mt-0.5 truncate text-sm text-texto-2">{resumen}</p>
      ) : (
        ayuda && <p className="mt-0.5 text-sm text-texto-2">{ayuda}</p>
      )}
    </>
  );

  const Contenedor = plana ? "div" : Card;
  return (
    <Contenedor className={`flex min-w-0 flex-col gap-4 ${className}`}>
      <div className="flex min-h-7 items-start justify-between gap-3">
        {plegable ? (
          <button
            type="button"
            aria-expanded={abierta}
            aria-label={`${titulo}. ${abierta ? r.cerrar : r.abrir}`}
            onClick={() => setManual(!abierta)}
            className="-m-2 flex min-w-0 flex-1 items-start justify-between gap-3 rounded-lg p-2 text-left hover:bg-superficie-2 active:bg-superficie-3"
          >
            <span className="min-w-0">{encabezado}</span>
            <Icon nombre="flecha" className={`mt-0.5 size-5 shrink-0 text-texto-2 transition-transform duration-150 ${abierta ? "rotate-180" : ""}`} />
          </button>
        ) : (
          <div className="min-w-0">{encabezado}</div>
        )}
        {derecha && <div className="shrink-0">{derecha}</div>}
      </div>
      {/* Plegado, el contenido sigue en el formulario (hidden no lo saca): lo escrito se guarda igual */}
      <div className={`min-w-0 flex-col gap-4 ${abierta ? "flex" : "hidden"}`}>
        {children}
      </div>
    </Contenedor>
  );
}
