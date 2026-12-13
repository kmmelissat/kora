"use client";

import {
  Banknote, CircleHelp, Compass, ExternalLink, House, MessageCircle, Package,
  PanelLeftClose, PanelLeftOpen, ReceiptText, Scale, Search, Settings, Store, Users, Wallet, type LucideIcon,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import {
  Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@/components/shadcn/sidebar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/shadcn/tooltip";
import { CerrarSesion } from "@/features/auth/ui/CerrarSesion";
import { cn } from "@/lib/cn";
import { ruta as rutaDe } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { ModalAcciones } from "./AccionRapida";
import { escribiendoEnCampo } from "./acciones";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";
import { Paleta } from "./Paleta";
import { useCerrarAfuera } from "./useCerrarAfuera";

const t = textos.nav;

type Seccion = { href: Route; etiqueta: string; Icono: LucideIcon; externo?: boolean; contador?: number };

// La app usa 14 px de base: las medidas del diseño van en px para que no se encojan.
const PILDORA =
  "h-[38px]! w-full gap-[10px] rounded-full pl-[14px]! pr-[12px]! text-[13px] leading-[18px] font-medium hover:bg-card/60 data-[active=true]:bg-card data-[active=true]:font-bold data-[active=true]:shadow-sm data-[active=true]:[&>svg]:text-brand group-data-[collapsible=icon]:size-[40px]! group-data-[collapsible=icon]:justify-center group-data-[collapsible=icon]:p-0! [&>svg]:size-[18px]";

const REDONDO = "flex shrink-0 items-center justify-center rounded-full border border-border bg-card shadow-xs hover:border-brand";

/** Con la barra recogida, cada ícono dice qué es en un globito. */
function Globito({ texto, ver, children }: { texto: string; ver: boolean; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right" sideOffset={8} hidden={!ver}>
        {texto}
      </TooltipContent>
    </Tooltip>
  );
}

/** La barra lateral de Kora. En el celular es el mismo contenido dentro de un cajón. */
export function BarraKora({ usuario, porAtender, slug, tieneLocal, esDuena }: DatosBarra) {
  const pathname = usePathname();
  const { state, isMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const recogida = state === "collapsed" && !isMobile;
  const [paleta, setPaleta] = useState(false);
  const [rapida, setRapida] = useState(false);

  // Al cambiar de pantalla se cierra lo que haya quedado abierto.
  useEffect(() => setOpenMobile(false), [pathname, setOpenMobile]);

  // ⌘K / Ctrl+K abre el buscador y N la acción rápida (salvo que estés escribiendo).
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const letra = e.key?.toLowerCase();
      if (!letra) return;
      if ((e.metaKey || e.ctrlKey) && letra === "k") {
        e.preventDefault();
        setOpenMobile(false);
        setPaleta((p) => !p);
      } else if (letra === "n" && !e.metaKey && !e.ctrlKey && !e.altKey && !escribiendoEnCampo(e.target)) {
        e.preventDefault();
        setRapida((r) => !r);
      }
    };
    document.addEventListener("keydown", tecla);
    return () => document.removeEventListener("keydown", tecla);
  }, [setOpenMobile]);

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

  const alternar = recogida ? t.abrirMenu : t.cerrarMenu;

  return (
    <>
      <Sidebar variant="inset" collapsible="icon" className="px-0! py-[16px]!">
        <SidebarHeader
          className={cn(
            "gap-[4px] px-[16px] pt-[20px] pb-0",
            recogida && "items-center",
          )}
        >
          <div className={cn("flex items-center pt-[4px] pb-[12px]", recogida ? "flex-col gap-[10px]" : "justify-between pl-[4px]")}>
            <Link href="/inicio" aria-label={textos.nombre} className="flex items-center gap-[10px] rounded-full">
              <span className={"relative block size-[38px] shrink-0"}>
                {/* eslint-disable-next-line @next/next/no-img-element -- el SVG trae aire alrededor: se agranda para que la moneda mida lo del diseño */}
                <img src="/kora/kori-moneda.svg" alt="" className="absolute top-1/2 left-1/2 size-[126%] max-w-none -translate-1/2" />
              </span>
              {!recogida && <span className="font-heading text-[32px] leading-[36px] tracking-[-0.02em]">kora</span>}
            </Link>
            {isMobile || recogida ? null : (
              <Globito texto={alternar} ver={false}>
                <button type="button" onClick={toggleSidebar} aria-label={alternar} aria-expanded className="flex size-[28px] shrink-0 items-center justify-center rounded-full text-muted-foreground/60 hover:bg-card/60 hover:text-foreground">
                  <PanelLeftClose className="size-[16px]" strokeWidth={1.5} />
                </button>
              </Globito>
            )}
          </div>
          <Globito texto={`${t.paleta.abrir} (${t.barra.atajoBuscar})`} ver={recogida}>
            <button
              type="button"
              onClick={() => {
                setOpenMobile(false);
                setPaleta(true);
              }}
              aria-label={t.paleta.abrir}
              className={cn(recogida ? "flex items-center justify-center rounded-full hover:bg-card/60" : REDONDO, "h-[38px]", recogida ? "w-[40px]" : "w-full justify-start gap-[10px] pr-[8px] pl-[13px]")}
            >
              <Search className="size-[18px] shrink-0" />
              {!recogida && (
                <>
                  <span className="flex-1 text-left text-[13px] leading-[18px] text-muted-foreground">{t.buscarCorto}</span>
                  <kbd className="rounded-full bg-muted px-[8px] py-[3px] font-sans text-[12px] leading-[16px] text-muted-foreground">{t.barra.atajoBuscar}</kbd>
                </>
              )}
            </button>
          </Globito>
        </SidebarHeader>

        <SidebarContent className={cn("gap-[4px] px-[16px] pt-[4px] group-data-[collapsible=icon]:overflow-y-auto", recogida && "items-center [scrollbar-width:none]")}>
          <nav aria-label="Principal" className={cn("flex w-full flex-col gap-[4px]", recogida && "items-center")}>
            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className={cn("flex w-full flex-col gap-[4px]", recogida && "items-center")}>
                {recogida ? (
                  <span aria-hidden="true" className="h-[8px] shrink-0" />
                ) : (
                  <h2 className="pt-[16px] pb-[4px] pl-[14px] font-sans text-[11px] leading-[16px] font-medium tracking-[0.08em] text-muted-foreground uppercase">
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
                              <span className="rounded-full bg-accent px-[8px] py-[2px] text-[12px] leading-[16px] font-medium text-accent-foreground">
                                <span className="sr-only">{t.porAtender(s.contador)}: </span>
                                {s.contador}
                              </span>
                            )}
                            {!recogida && s.externo && <ExternalLink className="size-[16px]! text-muted-foreground" />}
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

        <SidebarFooter className={cn("gap-[12px] px-[16px] pt-[8px] pb-[16px]", recogida && "items-center")}>
          {recogida && (
            <Globito texto={alternar} ver>
              <button type="button" onClick={toggleSidebar} aria-label={alternar} aria-expanded={false} className="flex size-[40px] shrink-0 items-center justify-center rounded-full text-muted-foreground/60 hover:bg-card/60 hover:text-foreground">
                <PanelLeftOpen className="size-[16px]" strokeWidth={1.5} />
              </button>
            </Globito>
          )}
          <Usuario usuario={usuario} recogida={recogida} />
        </SidebarFooter>
      </Sidebar>

      {rapida && <ModalAcciones cerrar={() => setRapida(false)} />}
      {paleta && <Paleta cerrar={() => setPaleta(false)} tieneLocal={tieneLocal} esDuena={esDuena} />}
    </>
  );
}

/** Quién está. Los ajustes abren un menú con Ayuda, Ajustes y Cerrar sesión, así salir nunca es un toque accidental. */
function Usuario({ usuario, recogida }: { usuario: DatosBarra["usuario"]; recogida: boolean }) {
  const [abierto, setAbierto] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useCerrarAfuera(abierto, () => setAbierto(false), ref);
  const iniciales = usuario.nombre.split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join("").toUpperCase();

  const avatar = (
    <span className="flex size-[32px] shrink-0 items-center justify-center overflow-hidden rounded-full border-[1.5px] border-foreground bg-accent text-[14px] leading-[20px] font-medium text-accent-foreground">
      {usuario.logo ? <Image src={usuario.logo} alt="" width={80} height={80} className="size-full object-cover" /> : iniciales}
    </span>
  );
  const boton = (props: ComponentProps<"button">) => (
    <button type="button" aria-label={t.menuPerfil} aria-haspopup="menu" aria-expanded={abierto} onClick={() => setAbierto((a) => !a)} {...props} />
  );
  const item = "flex min-h-11 items-center gap-3 rounded-full px-3 font-medium hover:bg-muted";

  return (
    <div ref={ref} className="relative shrink-0">
      {recogida ? (
        <Globito texto={usuario.nombre} ver={!abierto}>
          {boton({ className: "flex rounded-full", children: avatar })}
        </Globito>
      ) : (
        <div className="flex items-center gap-[10px] rounded-full border border-border bg-card py-[8px] pr-[12px] pl-[6px]">
          {avatar}
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-[13px] leading-[18px] font-medium">{usuario.nombre}</span>
            <span className="truncate text-[12px] leading-[16px] text-muted-foreground">{usuario.detalle}</span>
          </span>
          {boton({ className: "flex shrink-0 rounded-full after:absolute after:inset-0", children: <Settings className="size-[20px]" /> })}
        </div>
      )}
      {abierto && (
        <div role="menu" className="absolute bottom-full left-0 z-30 mb-2 w-[224px] rounded-[20px] border border-border bg-popover p-2 text-popover-foreground shadow-md">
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
