import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { textos } from "@/lib/textos";
import { Letras } from "./Palabras";

const t = textos.landing;
const hi = t.historia;

const COLUMNA = "mx-auto w-full max-w-[1240px] px-[clamp(20px,5vw,64px)]";

/** La barra de arriba: la pastilla con borde de Kora, con la marca, las paradas de la historia y el botón. Marca dónde vas y cuánto falta (Movimiento). */
export function Cabecera() {
  const n = t.escenario.nav;
  return (
    <header data-e="nav" className="esc-nav">
      <Link href="/" aria-label={textos.nombre} className="flex items-center">
        <Image src="/kora/logo.svg" alt="" width={86} height={28} priority className="h-7 w-auto" />
      </Link>
      <nav aria-label={textos.nombre} className="ls">
        <a href="#tienda" data-ir="tienda">
          {n.tienda}
        </a>
        <a href="#pedido" data-ir="pedido">
          {n.pedidos}
        </a>
        <a href="#cuentas" data-ir="cuentas">
          {n.cuentas}
        </a>
        <a href="#mas" data-ir="mas">
          {n.mas}
        </a>
        <a href="#preguntas" data-ir="preguntas">
          {n.preguntas}
        </a>
      </nav>
      <div className="flex items-center gap-1">
        <Link href="/login" className="hidden h-10 items-center rounded-full px-4 text-sm font-medium text-tinta-12 no-underline hover:bg-tinta-3 sm:inline-flex">
          {t.entrar}
        </Link>
        <a href="#lista" data-cta="barra_lista" className={`${estiloBotonKora("primario")} no-underline`}>
          {t.escenario.hero.botonCorto}
        </a>
      </div>
      <span aria-hidden="true" className="esc-prog">
        <i data-e="progreso" />
      </span>
    </header>
  );
}

// El papel del pedido: bordes perforados arriba y abajo (la sombra va afuera, porque la máscara la recortaría)
const PERFORADO = {
  mask: "radial-gradient(9px at 50% 0,#0000 98%,#000) top/22px 51% repeat-x, radial-gradient(9px at 50% 100%,#0000 98%,#000) bottom/22px 51% repeat-x",
  WebkitMask: "radial-gradient(9px at 50% 0,#0000 98%,#000) top/22px 51% repeat-x, radial-gradient(9px at 50% 100%,#0000 98%,#000) bottom/22px 51% repeat-x",
} as const;

/**
 * El cierre: la lista de espera como un pedido. Un foco sigue al mouse sobre una cuadrícula de puntos, las letras del titular
 * esquivan el cursor, y el formulario es el papel del pedido (perforado, con código de
 * barras). La entrada son persianas que suben. El formulario lo pone la ruta.
 */
export function Cierre({ formulario }: { formulario: ReactNode }) {
  const c = t.cierre;
  return (
    <>
      <section id="lista" data-entrada="persianas" data-cierre className="relative z-20 overflow-hidden bg-tinta-2 py-[clamp(88px,11vw,160px)] text-white">
        <div aria-hidden="true" className="absolute inset-0 flex">
          {Array.from({ length: 8 }, (_, i) => (
            <span key={i} data-persiana className="block h-full flex-1 origin-bottom bg-noche-1 outline outline-1 outline-noche-1" />
          ))}
        </div>
        <div aria-hidden="true" data-foco className="pointer-events-none absolute inset-0 [background:radial-gradient(520px_circle_at_var(--mx,72%)_var(--my,38%),rgb(200_241_105/0.16),transparent_62%)]" />
        <div
          aria-hidden="true"
          data-foco
          className="pointer-events-none absolute inset-0 opacity-70 [background-image:radial-gradient(rgb(255_255_255/0.55)_1px,transparent_1.6px)] [background-size:28px_28px] [mask-image:radial-gradient(300px_circle_at_var(--mx,72%)_var(--my,38%),#000,transparent)]"
        />
        <div className={`${COLUMNA} relative z-10 grid items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20`}>
          <div>
            <h2 data-letras className="m-0 font-heading text-[clamp(44px,6.4vw,100px)] font-normal leading-[0.98] tracking-[-0.03em]">
              <Letras texto={c.titulo} />
            </h2>
            <p data-rev className="m-0 mt-7 max-w-[26em] text-[clamp(16px,1.3vw,20px)] leading-relaxed text-white/75">
              {c.apoyo}
            </p>
          </div>
          <div data-ticket className="[perspective:1100px]">
            <div data-ticket-in className="-rotate-[1.6deg] drop-shadow-[0_40px_50px_rgb(0_0_0/0.55)] transition-transform duration-500 focus-within:rotate-0 hover:rotate-0">
              <div style={PERFORADO} className="bg-superficie px-6 pb-12 pt-10 text-texto sm:px-8">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="m-0 text-[14px] font-bold uppercase tracking-[0.18em] text-texto-2">{c.ticket.etiqueta}</p>
                    <p className="m-0 mt-1 font-heading text-[26px] leading-tight">{c.ticket.titulo}</p>
                  </div>
                  <span aria-hidden="true" className="mt-1 h-10 w-24 shrink-0 text-noche-1 [background:repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_5px,currentColor_5px_6px,transparent_6px_9px,currentColor_9px_12px,transparent_12px_14px)]" />
                </div>
                <span aria-hidden="true" className="my-5 block border-t-2 border-dashed border-linea" />
                {formulario}
                <span aria-hidden="true" className="mt-6 block border-t-2 border-dashed border-linea" />
                <p className="m-0 mt-3 text-center text-[14px] font-semibold uppercase tracking-[0.16em] text-texto-2">{c.ticket.pie}</p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <footer className="bg-noche-2 py-8 text-[14px] text-white/65">
        <div className={`${COLUMNA} flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center`}>
          <div className="flex items-center gap-3">
            <Image src="/kora/logo-blanco.svg" alt={textos.nombre} width={72} height={24} className="h-6 w-auto" />
            <span>{hi.pie}</span>
          </div>
          <nav aria-label={textos.pie.colLegal} className="flex flex-wrap gap-x-6 gap-y-2">
            <Link href="/ayuda" className="text-white/75 no-underline hover:text-white">
              {textos.pie.ayuda}
            </Link>
            <Link href="/privacidad" className="text-white/75 no-underline hover:text-white">
              {textos.pie.privacidad}
            </Link>
            <Link href="/terminos" className="text-white/75 no-underline hover:text-white">
              {textos.pie.terminos}
            </Link>
            <a href={`mailto:${textos.pie.correo}`} className="text-white/75 no-underline hover:text-white">
              {textos.pie.correo}
            </a>
          </nav>
          <span>{textos.pie.derechos}</span>
        </div>
      </footer>
    </>
  );
}
