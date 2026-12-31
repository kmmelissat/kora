"use client";

import {
  Banknote, ExternalLink, House, MessageCircle, Package, PanelLeftClose, PanelLeftOpen,
  ReceiptText, Scale, Store, Users, Wallet, type LucideIcon,
} from "lucide-react";
import { Highlight } from "@animate-ui/react/primitives/effects/highlight";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Route } from "next";
import { useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { ruta as rutaDe } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { ModalAcciones } from "./AccionRapida";
import { escribiendoEnCampo } from "./acciones";
import type { DatosBarra } from "./datosBarra";
import { activaEn } from "./menu";
import { CuentaAbajo } from "./CuentaAbajo";
import { EnlaceMenu, MenuAlHidratar, MenuLateral, useMenu } from "./MenuLateral";

const t = textos.nav;

type Seccion = { href: Route; etiqueta: string; Icono: LucideIcon; externo?: boolean; contador?: number };

/** Lo que aparece o desaparece al recoger la barra, al mismo ritmo que el ancho. */
const FUNDIDO = "transition-[opacity,filter] duration-[140ms] ease-out";

/** La barra lateral de Kora. En el celular es el mismo contenido dentro de un cajón. */
export function BarraKora(datos: DatosBarra) {
  return (
    <MenuAlHidratar>
      <Barra {...datos} />
    </MenuAlHidratar>
  );
}

function Barra({ usuario, porAtender, slug, esDuena }: DatosBarra) {
  const pathname = usePathname();
  const { abierto, esCelular, setCajonAbierto, alternar } = useMenu();
  const recogida = !abierto && !esCelular;
  const [rapida, setRapida] = useState(false);

  // Al cambiar de pantalla se cierra lo que haya quedado abierto.
  useEffect(() => setCajonAbierto(false), [pathname, setCajonAbierto]);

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
      ],
    },
  ];

  return (
    <>
      <MenuLateral>
        {/* Recoger no cambia el orden ni mueve los íconos: el texto solo se desvanece mientras la barra se angosta */}
        <div className="flex flex-col px-[16px] pt-[20px] pb-0 text-tinta-12 dark:text-tinta-2">
          <div className={cn("flex items-center pt-[2px] pb-[8px]", !recogida && "justify-between")}>
            {/* Un solo dibujo: la moneda cae sobre la columna de los íconos y la palabra sobre la de las etiquetas. Al recoger, el recorte esconde la palabra y la moneda no se mueve */}
            <Link href="/inicio" aria-label={textos.nombre} className={cn("block overflow-hidden rounded-lg transition-[width] duration-[280ms] ease-[cubic-bezier(0.77,0,0.175,1)]", recogida && "w-[38px]")}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kora/logo.svg" alt="" className="ml-[9px] h-[36px] w-auto max-w-none dark:hidden" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/kora/logo-blanco.svg" alt="" className="ml-[9px] hidden h-[36px] w-auto max-w-none dark:block" />
            </Link>
            {!esCelular && !recogida && <BotonRecoger recogida={false} alternar={alternar} />}
          </div>
          {/* Recogida, el botón para abrir queda justo debajo de la moneda, en la columna de los íconos */}
          {!esCelular && recogida && <BotonRecoger recogida alternar={alternar} />}
        </div>

        <div className="flex min-h-0 flex-1 flex-col gap-[4px] overflow-x-hidden overflow-y-auto px-[16px] pt-[4px] [scrollbar-width:none]">
          <nav aria-label="Principal" className="flex w-full flex-col gap-[4px]">
            {/* Un solo fondo que se desliza entre ítems con un resorte (Animate UI), también entre grupos */}
            <Highlight hover className="inset-0 rounded-lg bg-white/[0.08]" transition={{ type: "spring", stiffness: 500, damping: 40 }}>
            {grupos.map((g) => (
              <section key={g.titulo} aria-label={g.titulo} className="flex w-full flex-col gap-[4px]">
                <div className="relative h-[36px] shrink-0">
                  <h2 className={cn("pt-[16px] pl-[14px] font-sans text-[11px] leading-[16px] font-medium tracking-[0.08em] whitespace-nowrap text-tinta-11 dark:text-tinta-6 uppercase", FUNDIDO, recogida && "opacity-0 blur-[2px]")}>
                    {g.titulo}
                  </h2>
                  <span aria-hidden="true" className={cn("absolute top-1/2 left-[8px] h-px w-[28px] bg-white/[0.14]", FUNDIDO, !recogida && "opacity-0 blur-[2px]")} />
                </div>
                <ul className="flex w-full min-w-0 flex-col gap-[4px]">
                  {g.secciones.map((s) => {
                    const activa = !s.externo && activaEn(pathname, s.href);
                    return (
                      <EnlaceMenu
                        key={s.href}
                        href={s.href}
                        activa={activa}
                        etiqueta={s.etiqueta}
                        flotante={recogida}
                        aria-current={activa ? "page" : undefined}
                        aria-label={recogida ? s.etiqueta : undefined}
                        {...(s.externo ? { target: "_blank", rel: "noreferrer" } : {})}
                      >
                        <s.Icono />
                        <span className={cn("min-w-0 flex-1 overflow-hidden whitespace-nowrap", FUNDIDO, recogida && "opacity-0 blur-[2px]")}>{s.etiqueta}</span>
                        {!!s.contador && (
                          <span className={cn("rounded-full bg-primary px-[8px] py-[2px] text-[12px] leading-[16px] font-semibold text-primary-foreground", FUNDIDO, recogida && "opacity-0 blur-[2px]")}>
                            <span className="sr-only">{t.porAtender(s.contador)}: </span>
                            {s.contador}
                          </span>
                        )}
                        {s.externo && <ExternalLink className={cn("size-[16px]!", FUNDIDO, recogida ? "opacity-0" : "opacity-70")} />}
                        {s.externo && <span className="sr-only">{textos.explorar.sobre.nuevaPestana}</span>}
                      </EnlaceMenu>
                    );
                  })}
                </ul>
              </section>
            ))}
            </Highlight>
          </nav>
        </div>

        {/* Abajo del todo: Ayuda y tu cuenta */}
        <div className="flex flex-col px-[16px] pt-[8px] pb-[12px]">
          <CuentaAbajo usuario={usuario} recogida={recogida} fundido={FUNDIDO} />
        </div>

      </MenuLateral>

      {rapida && <ModalAcciones cerrar={() => setRapida(false)} />}
    </>
  );
}

/** Recoger o abrir el menú. Vive arriba, junto al logo, para que tu cuenta quede sola hasta abajo. */
function BotonRecoger({ recogida, alternar }: { recogida: boolean; alternar: () => void }) {
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={t.alternarMenu}
      aria-expanded={!recogida}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-lg text-tinta-11 transition-colors hover:bg-white/[0.08] hover:text-tinta-12 focus-visible:ring-2 focus-visible:ring-ring dark:text-tinta-6 dark:hover:text-tinta-2",
        recogida ? "mb-[4px] ml-[3px] size-[38px]" : "size-[34px]",
      )}
    >
      {recogida ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
    </button>
  );
}
