"use client";

import { Check, Monitor, Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { hoverFila } from "@/components/ui/Button";
import { textos } from "@/lib/textos";
import { elegirTema, suscribirTema, temaElegido } from "./tema";

const t = textos.nav;

const TEMAS = [
  { tema: "claro", etiqueta: t.tema.claro, Icono: Sun },
  { tema: "oscuro", etiqueta: t.tema.oscuro, Icono: Moon },
  { tema: "sistema", etiqueta: t.tema.sistema, Icono: Monitor },
] as const;

/** Claro, oscuro o como esté el sistema. */
export function Apariencia() {
  const elegido = useSyncExternalStore(suscribirTema, temaElegido, () => "sistema" as const);
  return (
    <div role="group" aria-label={t.tema.titulo} className="my-1 border-y border-linea py-1">
      {TEMAS.map(({ tema, etiqueta, Icono }) => (
        <button key={tema} type="button" role="menuitemradio" aria-checked={elegido === tema} onClick={() => elegirTema(tema)} className={`flex w-full text-left min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-teal-oscuro ${hoverFila}`}>
          <Icono className="size-5" />
          <span className="flex-1">{etiqueta}</span>
          {elegido === tema && <Check className="size-4" />}
        </button>
      ))}
    </div>
  );
}
