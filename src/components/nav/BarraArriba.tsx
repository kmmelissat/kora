"use client";

import { Bell, Check, ChevronLeft, CircleHelp, Monitor, Moon, Search, Settings, Sun } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { estiloBoton, hoverFila } from "@/components/ui/Button";
import { estiloBotonIcono } from "@/components/ui/BotonIcono";
import { CerrarSesion } from "@/features/auth/ui/CerrarSesion";
import { degradadoLogo } from "@/lib/degradadoLogo";
import { textos } from "@/lib/textos";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";
import { Paleta } from "./Paleta";
import { PeriodoEnBarra } from "./PeriodoEnBarra";
import { elegirTema, suscribirTema, temaElegido } from "./tema";
import { TITULOS } from "./titulos";
import { useCerrarAfuera } from "./useCerrarAfuera";

const t = textos.nav;

/** Pantallas dentro de una pestaña que llevan su propio título (y la flecha de volver) en la barra de arriba, sin migas ni encabezado */
const TITULO_DE_SUBPANTALLA: Record<string, string> = {
  "/productos/nuevo": textos.productos.form.titulo,
  "/productos/lote": textos.productos.lote.titulo,
  "/productos/materiales": textos.productos.materiales.titulo,
};

const BUSCADOR = `${estiloBoton("secundario", "barra")} md:w-[260px] md:justify-start md:gap-2 md:pr-2 md:pl-4`;
const CAMPANA = `relative ${estiloBotonIcono("secundario", "barra")}`;

/** La barra de arriba: en qué pestaña estás, el buscador, los avisos y tu cuenta. */
export function BarraArriba({ usuario, porAtender, tieneLocal, esDuena, puedeGestionar }: DatosBarra) {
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
    <div className="relative z-20 shrink-0 bg-panel px-4 pt-5 pb-2 dark:bg-background in-data-[vidrio]:bg-transparent dark:in-data-[vidrio]:bg-transparent md:px-[48px] md:pt-[40px]">
      {/* El mismo ancho que PanelContenido, para que los bordes caigan en línea */}
      <div className="mx-auto flex w-full max-w-[1600px] flex-wrap items-center gap-2 transition-[max-width] duration-300 ease-in-out group-has-data-[state=collapsed]/menu:max-w-full md:gap-3">
      {pathname === "/inicio" ? (
          <h1 className="min-w-0 flex-1 truncate text-[22px] leading-[28px]">{textos.inicio.saludo(usuario.nombre)}</h1>
        ) : TITULO_DE_SUBPANTALLA[pathname] ? (
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <Link href="/productos" aria-label={textos.productos.volver} title={textos.productos.volver} className="flex size-9 shrink-0 items-center justify-center rounded-[10px] text-texto-2 transition-colors hover:bg-gris-100 hover:text-teal-oscuro max-md:size-11">
              <ChevronLeft className="size-5" />
            </Link>
            <p className="min-w-0 truncate font-heading text-[22px] leading-[28px]">{TITULO_DE_SUBPANTALLA[pathname]}</p>
          </div>
        ) : (
          <p className="min-w-0 flex-1 truncate font-heading text-[22px] leading-[28px]">{titulo}</p>
        )}
      {(pathname === "/inicio" || pathname === "/balance/detalle") && puedeGestionar && (
          <div className="max-md:order-last max-md:basis-full">
            <PeriodoEnBarra ruta={pathname} />
          </div>
        )}
        <button type="button" onClick={() => setPaleta(true)} aria-label={t.paleta.abrir} className={BUSCADOR}>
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

/** Quién está. Tocar la cuenta abre un menú con Ayuda, Ajustes y Cerrar sesión, así salir nunca es un toque accidental. */
function Usuario({ usuario }: { usuario: DatosBarra["usuario"] }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useCerrarAfuera(abierto, () => setAbierto(false), ref);
  const iniciales = usuario.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();

  const avatar = (
    <span
      style={usuario.logo ? undefined : degradadoLogo(usuario.nombre)}
      className={`flex size-[42px] shrink-0 items-center justify-center overflow-hidden rounded-full border border-linea text-[14px] leading-[20px] font-medium transition-[filter] group-hover:brightness-110 ${usuario.logo ? "bg-card text-foreground" : "text-white"}`}
    >
      {usuario.logo ? <Image src={usuario.logo} alt="" width={80} height={80} className="size-full object-cover" /> : iniciales}
    </span>
  );
  const item = `flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm font-medium text-teal-oscuro ${hoverFila}`;

  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" aria-label={t.menuPerfil} aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} className="group flex shrink-0 rounded-full">
        {avatar}
      </button>
      {abierto && (
        <div role="menu" className="absolute top-full right-0 z-30 mt-2 w-[224px] animate-popover rounded-2xl border border-linea bg-superficie p-1.5 text-teal-oscuro shadow-lg">
          <Link role="menuitem" href={textos.ayuda.ruta} onClick={() => setAbierto(false)} className={item}>
            <CircleHelp className="size-5" />
            {t.ayuda}
          </Link>
          <Link role="menuitem" href="/ajustes" onClick={() => setAbierto(false)} className={item}>
            <Settings className="size-5" />
            {t.ajustes}
          </Link>
          <Apariencia />
          <CerrarSesion variante="menu" />
        </div>
      )}
    </div>
  );
}

const TEMAS = [
  { tema: "claro", etiqueta: t.tema.claro, Icono: Sun },
  { tema: "oscuro", etiqueta: t.tema.oscuro, Icono: Moon },
  { tema: "sistema", etiqueta: t.tema.sistema, Icono: Monitor },
] as const;

/** Claro, oscuro o como esté el sistema. */
function Apariencia() {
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
