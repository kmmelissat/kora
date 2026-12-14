"use client";

import {
  Banknote, Compass, ExternalLink, House, MessageCircle, Package, PanelLeftClose, PanelLeftOpen,
  ReceiptText, Scale, Store, Users, Wallet, type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import { useEffect, useState } from "react";
import {
  Sidebar, SidebarAlHidratar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/shadcn/sidebar";
import { cn } from "@/lib/cn";
import { ruta as rutaDe } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { ModalAcciones } from "./AccionRapida";
import { escribiendoEnCampo } from "./acciones";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";

const t = textos.nav;

type Seccion = { href: Route; etiqueta: string; Icono: LucideIcon; externo?: boolean; contador?: number };

/** Lo que aparece o desaparece al recoger la barra, al mismo ritmo que el ancho. */
const FUNDIDO = "transition-opacity duration-300 ease-in-out";

// La app usa 14 px de base: las medidas del diseño van en px para que no se encojan.
const PILDORA =
  "h-[38px]! w-full gap-[10px] rounded-full pl-[13px]! pr-[12px]! text-[13px] leading-[18px] font-medium text-tinta-12 dark:text-tinta-2 hover:bg-card/60 hover:text-tinta-12 dark:hover:text-tinta-2 data-[active=true]:bg-primary data-[active=true]:hover:bg-primary data-[active=true]:font-bold data-[active=true]:text-primary-foreground data-[active=true]:hover:text-primary-foreground group-data-[collapsible=icon]:h-[38px]! group-data-[collapsible=icon]:w-full! group-data-[collapsible=icon]:pl-[13px]! group-data-[collapsible=icon]:pr-[12px]! transition-colors [&>svg]:size-[18px]";

/** La barra lateral de Kora. En el celular es el mismo contenido dentro de un cajón. */
export function BarraKora(datos: DatosBarra) {
  return (
    <SidebarAlHidratar>
      <Barra {...datos} />
    </SidebarAlHidratar>
  );
}

function Barra({ porAtender, slug, esDuena }: DatosBarra) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const recogida = state === "collapsed" && !isMobile;
  const [rapida, setRapida] = useState(false);

  // Al cambiar de pantalla se cierra lo que haya quedado abierto.
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile]);

  // N abre la acción rápida (salvo que estés escribiendo)
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key?.toLowerCase() === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !escribiendoEnCampo(e.target)) {
        e.preventDefault();
        setRapida((r) => !r);
      }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, []);

  const tienda: Seccion[] = slug
    ? [{ href: rutaDe(`/c/${slug}`), etiqueta: t.tienda, Icono: Store, externo: true }]
    : esDuena
      ? [{ href: "/ajustes/tienda", etiqueta: t.tienda, Icono: Store }]
      : [];

  const grupos: { titulo: string; secciones: Seccion[] }[] = [
    {
      titulo: t.grupos.vender,
      secciones: [
        { href: "/inicio", etiqueta: t.inicio, Icono: House },
        { href: "/vender", etiqueta: t.mostrador, Icono: Banknote },
        { href: "/productos", etiqueta: t.productos, Icono: Package },
        { href: "/pedidos", etiqueta: t.pedidos, Icono: ReceiptText, contador: porAtender },
        { href: "/clientes", etiqueta: t.clientes, Icono: Users },
      ],
    },
    {
      titulo: t.grupos.dinero,
      secciones: [
        { href: "/movimientos", etiqueta: t.movimientos, Icono: Wallet },
        { href: "/balance", etiqueta: t.gestion, Icono: Scale },
      ],
    },
    {
      titulo: t.grupos.negocio,
      secciones: [
        { href: "/asistente", etiqueta: t.barra.asistente, Icono: MessageCircle },
        ...tienda,
        { href: "/marketplace", etiqueta: t.explorar, Icono: Compass, externo: true },
      ],
    },
  ];

  return (
    <>
      <Sidebar variant="inset" collapsible="icon" className="px-0! py-[16px]!">
        {/* Recoger no cambia el orden ni mueve los íconos: el texto solo se desvanece mientras la barra se angosta */}
        <SidebarHeader className="px-[16px] pt-[20px] pb-0 text-tinta-12 dark:text-tinta-2">
          <div className="pt-[4px] pb-[12px]">
            {/* Un solo dibujo, centrado: al recoger se desliza a la izquierda y el recorte esconde la palabra, así queda la moneda */}
            <Link href="/inicio" aria-label={textos.nombre} className="block overflow-hidden rounded-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kora/logo.svg" alt="" className={cn("h-[38px] w-auto max-w-none transition-[margin] duration-300 ease-in-out dark:hidden", recogida ? "ml-[3px]" : "ml-[52px]")} />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kora/logo-blanco.svg" alt="" className={cn("hidden h-[38px] w-auto max-w-none transition-[margin] duration-300 ease-in-out dark:block", recogida ? "ml-[3px]" : "ml-[52px]")} />
            </Link>
          </div>
        </SidebarHeader>

        <SidebarContent className="gap-[4px] overflow-x-hidden px-[16px] pt-[4px] [scrollbar-width:none] group-data-[collapsible=icon]:overflow-y-auto">
          <nav aria-label="Principal" className="flex w-full flex-col gap-[4px]">
            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className="flex w-full flex-col gap-[4px]">
                <div className="relative h-[36px] shrink-0">
                  <h2 className={cn("pt-[16px] pl-[14px] font-sans text-[11px] leading-[16px] font-medium tracking-[0.08em] whitespace-nowrap text-tinta-11 dark:text-tinta-6 uppercase", FUNDIDO, recogida && "opacity-0")}>
                    {g.titulo}
                  </h2>
                  <span aria-hidden="true" className={cn("absolute top-1/2 left-[8px] h-px w-[28px] bg-tinta-12/15 dark:bg-card", FUNDIDO, !recogida && "opacity-0")} />
                </div>
                <SidebarMenu className="gap-[4px]">
                  {g.secciones.map((s) => {
                    const activa = !s.externo && activaEn(pathname, s.href);
                    return (
                      <SidebarMenuItem key={s.href}>
                        <SidebarMenuButton asChild isActive={activa} tooltip={{ children: s.etiqueta, sideOffset: 8 }} className={PILDORA}>
                          <Link
                            href={s.href}
                            aria-current={activa ? "page" : undefined}
                            aria-label={recogida ? s.etiqueta : undefined}
                            {...(s.externo ? { target: "_blank", rel: "noreferrer" } : {})}
                          >
                            <s.Icono />
                            <span className={cn("min-w-0 flex-1 overflow-hidden whitespace-nowrap", FUNDIDO, recogida && "opacity-0")}>{s.etiqueta}</span>
                            {!!s.contador && (
                              <span className={cn("rounded-full bg-accent px-[8px] py-[2px] text-[12px] leading-[16px] font-bold text-accent-foreground", FUNDIDO, recogida && "opacity-0")}>
                                <span className="sr-only">{t.porAtender(s.contador)}: </span>
                                {s.contador}
                              </span>
                            )}
                            {s.externo && <ExternalLink className={cn("size-[16px]!", FUNDIDO, recogida ? "opacity-0" : "opacity-70")} />}
                            {s.externo && <span className="sr-only">{textos.explorar.sobre.nuevaPestana}</span>}
                          </Link>
                        </SidebarMenuButton>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </section>
            ))}
          </nav>
        </SidebarContent>

        {/* Abrir y recoger: en la misma esquina de las dos formas. En el celular el cajón se cierra tocando afuera */}
        {!isMobile && (
          <SidebarFooter className="px-[16px] pt-[8px] pb-[8px]">
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={t.alternarMenu}
              aria-expanded={!recogida}
              className={cn("flex size-[38px] items-center justify-center rounded-full text-tinta-11 dark:text-tinta-6 ml-[3px] hover:bg-card/60 hover:text-tinta-12 dark:hover:text-tinta-2")}
            >
              {recogida ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
            </button>
          </SidebarFooter>
        )}

      </Sidebar>

      {rapida && <ModalAcciones cerrar={() => setRapida(false)} />}
    </>
  );
}
