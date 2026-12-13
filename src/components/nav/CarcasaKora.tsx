"use client";

import { Menu } from "lucide-react";
import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/shadcn/sidebar";
import { textos } from "@/lib/textos";
import { CLAVE_CERRADO, EVENTO_MENU, menuCerrado, suscribirMenu } from "./menu";

const t = textos.nav;

// Grano de publicidad: ruido en SVG, sin archivo aparte
const GRANO =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='g'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23g)'/%3E%3C/svg%3E\")";

/** El fondo de la app, detrás de la barra: turquesa a violeta con manchas lima y celeste, y grano. */
function Fondo() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden bg-linear-to-b from-turquesa-10 to-violeta-9">
      <div className="absolute -top-[140px] -left-[120px] size-[360px] rounded-full bg-lima-9/50 blur-[90px]" />
      <div className="absolute -bottom-[140px] -left-[100px] size-[380px] rounded-full bg-celeste-9/50 blur-[100px]" />
      <div className="absolute inset-0 opacity-25 mix-blend-overlay" style={{ backgroundImage: GRANO }} />
    </div>
  );
}

function EncabezadoCelular() {
  const { setOpenMobile, openMobile } = useSidebar();
  return (
    <header className="relative flex items-center gap-2 px-3 py-2 text-primary-foreground md:hidden">
      <button type="button" onClick={() => setOpenMobile(true)} aria-label={t.menuAbrir} aria-expanded={openMobile} aria-haspopup="dialog" className="flex size-11 items-center justify-center">
        <Menu className="size-6" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/kori-moneda.svg" alt="" className="size-10" />
      <span className="font-heading text-[30px] leading-none">kora</span>
    </header>
  );
}

/**
 * El marco de la app: la barra lateral sobre el fondo con brillos y, al lado, el panel redondeado con la pantalla.
 * Recuerda si dejaste la barra recogida.
 */
export function CarcasaKora({ barra, arriba, children }: { barra: ReactNode; arriba: ReactNode; children: ReactNode }) {
  // El servidor la dibuja abierta y el navegador lo ajusta al hidratar.
  const cerrado = useSyncExternalStore(suscribirMenu, menuCerrado, () => false);
  const cambiar = (abierta: boolean) => {
    try {
      localStorage.setItem(CLAVE_CERRADO, abierta ? "0" : "1");
    } catch {}
    window.dispatchEvent(new Event(EVENTO_MENU));
  };

  return (
    <SidebarProvider
      open={!cerrado}
      onOpenChange={cambiar}
      style={{ "--sidebar-width": "256px", "--sidebar-width-icon": "76px" } as CSSProperties}
      className="relative isolate bg-background! max-md:flex-col md:h-dvh md:overflow-hidden"
    >
      <Fondo />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20 focus:rounded-full focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        {t.saltar}
      </a>
      {/* La barra de shadcn pinta su fondo: se deja transparente para que se vean los brillos */}
      <div className="contents [&_[data-slot=sidebar-inner]]:bg-transparent">{barra}</div>
      <EncabezadoCelular />
      <SidebarInset
        id="contenido"
        tabIndex={-1}
        className="min-h-0 min-w-0 overflow-hidden rounded-[28px] bg-card shadow-xs max-md:mx-2 max-md:mb-2 max-md:w-auto md:my-[16px] md:mr-[16px]"
      >
        {arriba}
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
