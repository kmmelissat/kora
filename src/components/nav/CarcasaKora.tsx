"use client";

import { Menu } from "lucide-react";
import { useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/shadcn/sidebar";
import { textos } from "@/lib/textos";
import { CLAVE_CERRADO, EVENTO_MENU, menuCerrado, suscribirMenu } from "./menu";

const t = textos.nav;

/** Los brillos de marca detrás de la barra y en las esquinas. */
function Brillos() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden">
      <div className="absolute -top-[120px] -left-[140px] size-[420px] rounded-full bg-turquesa-9/35 blur-[110px]" />
      <div className="absolute top-[660px] -left-[120px] size-[380px] rounded-full bg-violeta-9/26 blur-[110px]" />
      <div className="absolute -top-[160px] -right-[80px] size-[360px] rounded-full bg-lima-9/16 blur-[110px]" />
    </div>
  );
}

function EncabezadoCelular() {
  const { setOpenMobile, openMobile } = useSidebar();
  return (
    <header className="flex items-center gap-2 px-3 py-2 md:hidden">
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
export function CarcasaKora({ barra, children }: { barra: ReactNode; children: ReactNode }) {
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
      <Brillos />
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
        className="min-h-0 min-w-0 overflow-hidden rounded-[28px] border border-border bg-card shadow-md max-md:mx-2 max-md:mb-2 max-md:w-auto md:my-[16px] md:mr-[16px]"
      >
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-[200px] right-[0px] size-[380px] rounded-full bg-violeta-9/14 blur-[100px]" />
          <div className="absolute -top-[180px] right-[320px] size-[300px] rounded-full bg-turquesa-9/14 blur-[100px]" />
        </div>
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
