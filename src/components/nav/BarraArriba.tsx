"use client";

import { Bell, CircleHelp, Search, Settings } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { CerrarSesion } from "@/features/auth/ui/CerrarSesion";
import { textos } from "@/lib/textos";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";
import { Paleta } from "./Paleta";
import { TITULOS } from "./titulos";
import { useCerrarAfuera } from "./useCerrarAfuera";

const t = textos.nav;

const BOTON = "flex size-[42px] shrink-0 items-center justify-center rounded-full border border-border hover:border-brand";

/** La barra de arriba: en qué pestaña estás, el buscador, los avisos y tu cuenta. */
export function BarraArriba({ usuario, porAtender, tieneLocal, esDuena }: DatosBarra) {
  const pathname = usePathname();
  const [paleta, setPaleta] = useState(false);
  const titulo = TITULOS.find((x) => activaEn(pathname, x.href))?.etiqueta ?? textos.nombre;

  // ⌘K / Ctrl+K abre el buscador
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key?.toLowerCase() === "k") {
        e.preventDefault();
        setPaleta((p) => !p);
      }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);

  return (
    <div className="relative z-20 shrink-0 border-b border-border px-4 py-3 md:px-[40px]">
      {/* El mismo ancho que PanelContenido, para que los bordes caigan en línea */}
      <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center gap-2 transition-[max-width] duration-200 ease-linear group-has-data-[state=collapsed]/sidebar-wrapper:max-w-full md:gap-3">
      {pathname === "/inicio" ? (
          <h1 className="min-w-0 flex-1 truncate text-[22px] leading-[28px]">{textos.inicio.saludo(usuario.nombre)}</h1>
        ) : (
          <p className="min-w-0 flex-1 truncate font-heading text-[22px] leading-[28px]">{titulo}</p>
        )}
      <button type="button" onClick={() => setPaleta(true)} aria-label={t.paleta.abrir} className={`${BOTON} md:w-[260px] md:justify-start md:gap-2 md:pr-2 md:pl-4`}>
        <Search className="size-[18px] shrink-0" />
        <span className="hidden flex-1 text-left text-[13px] text-muted-foreground md:block">{t.buscarCorto}</span>
        <kbd className="hidden rounded-full bg-muted px-2 py-[3px] font-sans text-[12px] leading-[16px] text-muted-foreground md:block">{t.barra.atajoBuscar}</kbd>
      </button>
      <Avisos porAtender={porAtender} />
      <Usuario usuario={usuario} />
      {paleta && <Paleta cerrar={() => setPaleta(false)} tieneLocal={tieneLocal} esDuena={esDuena} />}
      </div>
    </div>
  );
}

function Avisos({ porAtender }: { porAtender: number }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useCerrarAfuera(abierto, () => setAbierto(false), ref);

  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" aria-label={porAtender ? `${t.avisos}: ${t.porAtender(porAtender)}` : t.avisos} aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} className={`relative ${BOTON}`}>
        <Bell className="size-[18px]" />
        {porAtender > 0 && <span aria-hidden="true" className="absolute top-[8px] right-[9px] size-[9px] rounded-full bg-violeta-9" />}
      </button>
      {abierto && (
        <div className="absolute top-full right-0 z-30 mt-2 w-[240px] rounded-[20px] border border-border bg-popover p-2 text-sm text-popover-foreground shadow-md">
          {porAtender > 0 ? (
            <Link href="/pedidos" onClick={() => setAbierto(false)} className="flex min-h-11 items-center rounded-full px-3 font-medium hover:bg-muted">
              {t.porAtender(porAtender)}
            </Link>
          ) : (
            <p className="px-3 py-2 text-muted-foreground">{t.sinAvisos}</p>
          )}
        </div>
      )}
    </div>
  );
}

/** Quién está. Tocar la cuenta abre un menú con Ayuda, Ajustes y Cerrar sesión, así salir nunca es un toque accidental. */
function Usuario({ usuario }: { usuario: DatosBarra["usuario"] }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useCerrarAfuera(abierto, () => setAbierto(false), ref);
  const iniciales = usuario.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();

  const avatar = (
    <span className="flex size-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-foreground bg-accent text-[14px] leading-[20px] font-medium text-accent-foreground">
      {usuario.logo ? <Image src={usuario.logo} alt="" width={80} height={80} className="size-full object-cover" /> : iniciales}
    </span>
  );
  const item = "flex min-h-11 items-center gap-3 rounded-full px-3 font-medium hover:bg-muted";

  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" aria-label={t.menuPerfil} aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} className="flex shrink-0 rounded-full hover:opacity-80">
        {avatar}
      </button>
      {abierto && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-2 w-[224px] rounded-[20px] border border-border bg-popover p-2 text-popover-foreground shadow-md">
          <Link role="menuitem" href={textos.ayuda.ruta} onClick={() => setAbierto(false)} className={item}>
            <CircleHelp className="size-5" />
            {t.ayuda}
          </Link>
          <Link role="menuitem" href="/ajustes" onClick={() => setAbierto(false)} className={item}>
            <Settings className="size-5" />
            {t.ajustes}
          </Link>
          <CerrarSesion variante="menu" />
        </div>
      )}
    </div>
  );
}
