import Link from "next/link";
import { accionesDe } from "@/components/nav/acciones";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";
import { Panel } from "./Panel";

/** Lo que se hace más seguido, a un toque: cuatro botones en rejilla. */
export function AccionesRapidas() {
  return (
    <Panel role="region" aria-labelledby="acciones-rapidas">
      <h2 id="acciones-rapidas" className="mb-3 text-base font-semibold">
        {textos.inicio.accionesRapidasTitulo}
      </h2>
      <ul className="grid grid-cols-2 gap-2.5">
        {accionesDe().map((a) => (
          <li key={a.href} className="flex">
            <Link
              href={a.href}
              className="flex min-h-12 w-full items-center gap-2.5 rounded-lg border border-transparent bg-superficie-3 px-3 text-sm font-medium text-texto transition-colors hover:border-linea hover:bg-superficie-2 active:bg-superficie-3"
            >
              <Icon nombre={a.icono} className="size-[18px] shrink-0 text-texto-2" />
              <span className="min-w-0 flex-1 leading-tight">{a.etiqueta}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Panel>
  );
}
