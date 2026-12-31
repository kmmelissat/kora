"use client";

import { ChevronsUpDown, CircleHelp, Settings } from "lucide-react";
import Link from "next/link";
import { useRef, useState } from "react";
import { CerrarSesion } from "@/features/auth/ui/CerrarSesion";
import { cn } from "@/lib/cn";
import { hoverFila } from "@/components/ui/Button";
import { textos } from "@/lib/textos";
import { Apariencia } from "./Apariencia";
import type { DatosBarra } from "./datosBarra";
import { PILDORA } from "./MenuLateral";
import { useCerrarAfuera } from "./useCerrarAfuera";

const t = textos.nav;

const FILA = `${PILDORA} hover:bg-white/[0.08]`;
const item = `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-teal-oscuro ${hoverFila}`;

/**
 * Lo de abajo del menú lateral: Ayuda y tu cuenta. La cuenta es una sola pieza: el negocio (avatar, nombre y rol) y al tocarla
 * abre un menú hacia arriba con Ajustes, la apariencia (claro, oscuro o el del sistema) y Cerrar sesión, así salir nunca es un
 * toque accidental. Recogida queda solo el avatar, en la misma columna que los íconos.
 */
export function CuentaAbajo({ usuario, recogida, fundido }: { usuario: DatosBarra["usuario"]; recogida: boolean; fundido: string }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useCerrarAfuera(abierto, () => setAbierto(false), ref);
  const texto = cn("min-w-0 flex-1 truncate", fundido, recogida && "opacity-0 blur-[2px]");

  return (
    <div className="flex flex-col gap-[4px]">
      <Link href={textos.ayuda.ruta} title={recogida ? t.ayuda : undefined} aria-label={recogida ? t.ayuda : undefined} className={FILA}>
        <CircleHelp />
        <span className={texto}>{t.ayuda}</span>
      </Link>
      <div ref={ref} className="relative">
        <button
          type="button"
          onClick={() => setAbierto((a) => !a)}
          aria-label={t.menuPerfil}
          aria-haspopup="menu"
          aria-expanded={abierto}
          title={recogida ? t.menuPerfil : undefined}
          className="flex w-full items-center gap-[10px] rounded-lg p-[8px] text-left outline-hidden transition-colors hover:bg-white/[0.08] focus-visible:ring-2 focus-visible:ring-ring"
        >
          {usuario.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={usuario.logo} alt="" className="size-[28px] shrink-0 rounded-lg object-cover" />
          ) : (
            <span aria-hidden="true" className="grid size-[28px] shrink-0 place-items-center rounded-lg bg-primary text-[11px] font-semibold text-primary-foreground">
              {usuario.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join("")}
            </span>
          )}
          <span className={cn("min-w-0 flex-1 leading-tight", fundido, recogida && "w-0 flex-none overflow-hidden opacity-0 blur-[2px]")}>
            <span className="block truncate text-[13px] font-medium text-tinta-2">{usuario.nombre}</span>
            <span className="block truncate text-[12px] text-tinta-6">{usuario.detalle}</span>
          </span>
          <ChevronsUpDown aria-hidden="true" className={cn("size-[14px]! shrink-0 text-tinta-7", fundido, recogida && "hidden")} />
        </button>
        {abierto && (
          <div role="menu" className={cn("absolute z-30 w-[224px] animate-popover rounded-2xl border border-linea bg-superficie p-1.5 text-teal-oscuro shadow-lg", recogida ? "bottom-0 left-full ml-3" : "bottom-full left-0 mb-2")}>
            <Link role="menuitem" href="/ajustes" onClick={() => setAbierto(false)} className={item}>
              <Settings className="size-5" />
              {t.ajustes}
            </Link>
            <Apariencia />
            <CerrarSesion variante="menu" />
          </div>
        )}
      </div>
    </div>
  );
}
