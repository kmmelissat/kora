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

// La app usa 14 px de base: las medidas del diseño van en px para que no se encojan.
const PILDORA =
  "h-[38px]! w-full gap-[10px] rounded-full pl-[13px]! pr-[12px]! text-[13px] leading-[18px] font-medium text-primary-foreground hover:bg-card/20 hover:text-primary-foreground data-[active=true]:bg-card data-[active=true]:hover:bg-card data-[active=true]:font-bold data-[active=true]:text-foreground data-[active=true]:hover:text-foreground group-data-[collapsible=icon]:size-[38px]! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! [&>svg]:size-[18px]";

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
        <SidebarHeader
          className={cn(
            "gap-[4px] px-[16px] pt-[20px] pb-0 text-primary-foreground",
            recogida && "items-center",
          )}
        >
          <div className="flex items-center justify-center pt-[4px] pb-[12px]">
            <Link href="/inicio" aria-label={textos.nombre} className="flex items-center gap-[10px] rounded-full">
              <span className={"relative block size-[38px] shrink-0"}>
                {/* eslint-disable-next-line @next/next/no-img-element -- el SVG trae aire alrededor: se agranda para que la moneda mida lo del diseño */}
                <img src="/kora/kori-moneda.svg" alt="" className="absolute top-1/2 left-1/2 size-[126%] max-w-none -translate-1/2" />
              </span>
              {!recogida && <span className="font-heading text-[32px] leading-[36px] tracking-[-0.02em]">kora</span>}
            </Link>
          </div>
        </SidebarHeader>

        <SidebarContent className={cn("gap-[4px] px-[16px] pt-[4px] group-data-[collapsible=icon]:overflow-y-auto", recogida && "items-center [scrollbar-width:none]")}>
          <nav aria-label="Principal" className={cn("flex w-full flex-col gap-[4px]", recogida && "items-center")}>
            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className={cn("flex w-full flex-col gap-[4px]", recogida && "items-center")}>
                {recogida ? (
                  <span aria-hidden="true" className="flex h-[36px] shrink-0 items-center">
                    <span className="h-px w-[28px] bg-card/40" />
                  </span>
                ) : (
                  <h2 className="pt-[16px] pb-[4px] pl-[14px] font-sans text-[11px] leading-[16px] font-medium tracking-[0.08em] text-primary-foreground/80 uppercase">
                    {g.titulo}
                  </h2>
                )}
                <SidebarMenu className={cn("gap-[4px]", recogida && "items-center")}>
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
                            {!recogida && <span className="flex-1 truncate">{s.etiqueta}</span>}
                            {!recogida && !!s.contador && (
                              <span className="rounded-full bg-accent px-[8px] py-[2px] font-bold text-[12px] leading-[16px] font-medium text-accent-foreground">
                                <span className="sr-only">{t.porAtender(s.contador)}: </span>
                                {s.contador}
                              </span>
                            )}
                            {!recogida && s.externo && <ExternalLink className="size-[16px]! opacity-70" />}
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
          <SidebarFooter className={cn("px-[16px] pt-[8px] pb-[8px]", recogida && "items-center")}>
            <button
              type="button"
              onClick={toggleSidebar}
              aria-label={t.alternarMenu}
              aria-expanded={!recogida}
              className={cn("flex size-[38px] items-center justify-center rounded-full text-primary-foreground/80 hover:bg-card/20 hover:text-primary-foreground", !recogida && "ml-[3px]")}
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
