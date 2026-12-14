"use client";

import { Menu } from "lucide-react";
import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { SidebarInset, SidebarProvider, useSidebar } from "@/components/shadcn/sidebar";
import { textos } from "@/lib/textos";
import { aplicarTema, SCRIPT_TEMA, suscribirTema } from "./tema";
import { CLAVE_CERRADO, EVENTO_MENU, menuCerrado, suscribirMenu } from "./menu";

const t = textos.nav;

/** El fondo de la app, detrás de la barra. */
function Fondo() {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-linear-to-b from-turquesa-5 to-violeta-5" data-fondo-kora="" />;
}

function EncabezadoCelular() {
  const { setOpenMobile, openMobile } = useSidebar();
  return (
    <header className="relative flex items-center gap-2 px-3 py-2 text-tinta-12 md:hidden dark:text-tinta-2">
      <button type="button" onClick={() => setOpenMobile(true)} aria-label={t.menuAbrir} aria-expanded={openMobile} aria-haspopup="dialog" className="flex size-11 items-center justify-center">
        <Menu className="size-6" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/logo.svg" alt="kora" className="h-9 w-auto dark:hidden" />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/logo-blanco.svg" alt="kora" className="hidden h-9 w-auto dark:block" />
    </header>
  );
}

/**
 * El marco de la app: la barra lateral sobre el fondo con brillos y, al lado, el panel redondeado con la pantalla.
 * Recuerda si dejaste la barra recogida.
 */
export function CarcasaKora({ barra, arriba, children, cerradoInicial }: { barra: ReactNode; arriba: ReactNode; children: ReactNode; cerradoInicial: boolean }) {
  // El servidor la dibuja como diga la cookie; así al recargar no se abre para volver a cerrarse.
  const cerrado = useSyncExternalStore(suscribirMenu, menuCerrado, () => cerradoInicial);
  useEffect(() => {
    document.cookie = `${CLAVE_CERRADO}=${menuCerrado() ? "1" : "0"};path=/;max-age=31536000;samesite=lax`;
  }, [cerrado]);
  const cambiar = (abierta: boolean) => {
    try {
      localStorage.setItem(CLAVE_CERRADO, abierta ? "0" : "1");
    } catch {}
    window.dispatchEvent(new Event(EVENTO_MENU));
  };

  // El tema oscuro solo vale dentro del panel: al salir se quita, que las páginas públicas van siempre en claro.
  useEffect(() => {
    aplicarTema();
    const quitar = suscribirTema(aplicarTema);
    return () => {
      quitar();
      document.documentElement.classList.remove("dark");
    };
  }, []);

  return (
    <SidebarProvider
      defaultOpen={!cerradoInicial}
      open={!cerrado}
      onOpenChange={cambiar}
      style={{ "--sidebar-width": "256px", "--sidebar-width-icon": "76px" } as CSSProperties}
      className="relative isolate bg-background! h-dvh overflow-hidden max-md:flex-col"
    >
      <script suppressHydrationWarning type={typeof window === "undefined" ? undefined : "application/json"} dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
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
        className="min-h-0 min-w-0 overflow-hidden rounded-[28px] bg-turquesa-2 shadow-xs dark:bg-background max-md:mx-2 max-md:mb-2 max-md:w-auto md:my-[16px] md:mr-[16px]"
      >
        {arriba}
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
}
