"use client";

import { Bell, ChevronLeft, Menu, Search } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { estiloBoton, hoverFila } from "@/components/ui/Button";
import { estiloBotonIcono } from "@/components/ui/BotonIcono";
import { textos } from "@/lib/textos";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";
import { useMenu } from "./MenuLateral";
import { Paleta } from "./Paleta";
import { PeriodoEnBarra } from "./PeriodoEnBarra";
import { TITULOS } from "./titulos";
import { useCerrarAfuera } from "./useCerrarAfuera";

const t = textos.nav;

/** Pantallas dentro de una pestaña que llevan su propio título (y la flecha de volver) en la barra de arriba, sin migas ni encabezado */
const TITULO_DE_SUBPANTALLA: Record<string, string> = {
  "/productos/nuevo": textos.productos.form.titulo,
  "/productos/lote": textos.productos.lote.titulo,
  "/productos/importar": textos.productos.importar.boton,
  "/productos/materiales": textos.productos.materiales.titulo,
  "/productos/categorias": textos.categorias.titulo,
};

const BUSCADOR = `${estiloBoton("secundario", "barra")} md:w-[260px] md:justify-start md:gap-2 md:pr-2 md:pl-4`;
const CAMPANA = `relative ${estiloBotonIcono("secundario", "barra")}`;

/** La barra de arriba: en qué pestaña estás, el buscador y los avisos. Tu cuenta vive abajo, en el menú lateral. */
export function BarraArriba({ usuario, porAtender, tieneLocal, esDuena, puedeGestionar }: DatosBarra) {
  const pathname = usePathname();
  const [paleta, setPaleta] = useState(false);
  const { setCajonAbierto, cajonAbierto } = useMenu();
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
    <div className="relative z-20 shrink-0 bg-panel px-4 pt-5 pb-2 dark:bg-background in-data-[vidrio]:bg-transparent dark:in-data-[vidrio]:bg-transparent md:px-[48px] md:pt-[40px]">
      {/* El mismo ancho que PanelContenido, para que los bordes caigan en línea */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-2 transition-[max-width] duration-300 ease-in-out group-has-data-[state=collapsed]/menu:max-w-full md:gap-3">
      {/* En el celular el menú es un cajón: este botón lo abre (hamburguesa) y es el único encabezado de la pantalla */}
        <button type="button" onClick={() => setCajonAbierto(true)} aria-label={t.menuAbrir} aria-expanded={cajonAbierto} aria-haspopup="dialog" className={`${estiloBotonIcono("secundario", "barra")} md:hidden`}>
          <Menu className="size-5" />
        </button>
      {pathname === "/inicio" ? (
          <h1 className="min-w-0 flex-1 truncate text-[22px] leading-[28px]">{textos.inicio.saludo(usuario.nombre)}</h1>
        ) : TITULO_DE_SUBPANTALLA[pathname] ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Link href="/productos" aria-label={textos.productos.volver} title={textos.productos.volver} className="flex size-9 shrink-0 items-center justify-center rounded-xl text-texto-2 transition-colors hover:bg-superficie-2 hover:text-teal-oscuro max-md:size-11">
              <ChevronLeft className="size-5" />
            </Link>
            <p className="min-w-0 truncate font-heading text-[19px] leading-[26px] md:text-[22px] md:leading-[28px]">{TITULO_DE_SUBPANTALLA[pathname]}</p>
          </div>
        ) : (
          <p className="min-w-0 flex-1 truncate font-heading text-[19px] leading-[26px] md:text-[22px] md:leading-[28px]">{titulo}</p>
        )}
      {(pathname === "/inicio" || pathname === "/balance/detalle") && puedeGestionar && (
          <div className="max-md:order-last max-md:basis-full">
            <PeriodoEnBarra ruta={pathname} />
          </div>
        )}
        <button type="button" onClick={() => setPaleta(true)} aria-label={t.paleta.abrir} className={BUSCADOR}>
        <Search className="size-[18px] shrink-0" />
        <span className="hidden flex-1 text-left text-[13px] text-muted-foreground md:block">{t.buscarCorto}</span>
        <kbd className="hidden rounded-md bg-muted px-2 py-[3px] font-sans text-[12px] leading-[16px] text-muted-foreground md:block">{t.barra.atajoBuscar}</kbd>
      </button>
      <Avisos porAtender={porAtender} />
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
      <button type="button" aria-label={porAtender ? `${t.avisos}: ${t.porAtender(porAtender)}` : t.avisos} aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} className={CAMPANA}>
        <Bell className="size-[18px]" />
        {porAtender > 0 && <span aria-hidden="true" className="absolute top-[8px] right-[9px] size-[9px] rounded-full bg-violeta-9" />}
      </button>
      {abierto && (
        <div className="absolute top-full right-0 z-30 mt-2 w-[240px] animate-popover rounded-2xl border border-linea bg-superficie p-1.5 text-teal-oscuro shadow-lg text-sm">
          {porAtender > 0 ? (
            <Link href="/pedidos" onClick={() => setAbierto(false)} className={`flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-teal-oscuro ${hoverFila}`}>
              {t.porAtender(porAtender)}
            </Link>
          ) : (
            <p className="px-3 py-2 text-texto-2">{t.sinAvisos}</p>
          )}
        </div>
      )}
    </div>
  );
}
