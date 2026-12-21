"use client";

import { Menu } from "lucide-react";
import { useEffect, useSyncExternalStore, type CSSProperties, type ReactNode } from "react";
import { textos } from "@/lib/textos";
import { aplicarTema, SCRIPT_TEMA, suscribirTema } from "./tema";
import { ProveedorMenu, useMenu } from "./MenuLateral";
import { CLAVE_CERRADO, EVENTO_MENU, menuCerrado, suscribirMenu } from "./menu";

const t = textos.nav;

/** El fondo de la app, detrás de la barra. */
function Fondo({ vidrio }: { vidrio: boolean }) {
  return <div aria-hidden="true" className="pointer-events-none fixed inset-0 bg-tinta-12" data-fondo-kora="" data-vidrio={vidrio || undefined} />;
}

function EncabezadoCelular() {
  const { setCajonAbierto, cajonAbierto } = useMenu();
  return (
    <header className="relative flex items-center gap-2 px-3 py-2 text-tinta-2 md:hidden">
      <button type="button" onClick={() => setCajonAbierto(true)} aria-label={t.menuAbrir} aria-expanded={cajonAbierto} aria-haspopup="dialog" className="flex size-11 items-center justify-center">
        <Menu className="size-6" />
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/logo-blanco.svg" alt="kora" className="h-9 w-auto" />
    </header>
  );
}

/**
 * El marco de la app: la barra lateral sobre el fondo con brillos y, al lado, el panel redondeado con la pantalla.
 * Recuerda si dejaste la barra recogida.
 */
export function CarcasaKora({ barra, arriba, children, cerradoInicial }: { barra: ReactNode; arriba: ReactNode; children: ReactNode; cerradoInicial: boolean }) {
  // El servidor la dibuja como diga la cookie; así al recargar no se abre para volver a cerrarse.
  // El fondo con brillos y el panel de vidrio son de todo el panel.
  const vidrio = true;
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
    <ProveedorMenu
      abierto={!cerrado}
      alCambiar={cambiar}
      style={{ "--menu-ancho": "256px", "--menu-ancho-recogido": "76px" } as CSSProperties}
      className="relative isolate bg-background! h-dvh overflow-hidden max-md:flex-col"
    >
      <script suppressHydrationWarning type={typeof window === "undefined" ? undefined : "application/json"} dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      <Fondo vidrio={vidrio} />
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-20 focus:rounded-full focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        {t.saltar}
      </a>
      {/* La barra no pinta fondo: se ven los brillos de atrás */}
      <div className="dark contents">{barra}</div>
      <EncabezadoCelular />
      <main
        id="contenido"
        data-vidrio={vidrio || undefined}
        tabIndex={-1}
        className={`relative flex w-full flex-1 flex-col min-h-0 min-w-0 overflow-hidden rounded-[28px] shadow-xs max-md:mx-2 max-md:mb-2 max-md:w-auto md:my-[16px] md:mr-[16px] ${vidrio ? "" : "bg-panel dark:bg-background"}`}
      >
        {arriba}
        {children}
      </main>
    </ProveedorMenu>
  );
}
