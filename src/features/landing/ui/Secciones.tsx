import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { textos } from "@/lib/textos";
import { Letras } from "./Palabras";
import { Rodar } from "./Rodar";

const t = textos.landing;
const hi = t.historia;

const COLUMNA = "mx-auto w-full max-w-[1240px] px-[clamp(20px,5vw,64px)]";

/** La barra de arriba: una pastilla corta con la marca, tres enlaces (Cómo funciona, Qué incluye, Preguntas frecuentes), "Entrar" y el botón. */
export function Cabecera() {
  const n = t.escenario.nav;
  return (
    <header data-e="nav" className="esc-nav">
      <Link href="/" aria-label={textos.nombre} className="flex items-center">
        <Image src="/kora/logo-blanco.svg" alt="" width={86} height={28} priority className="h-7 w-auto" />
      </Link>
      <nav aria-label={textos.nombre} className="ls">
        <a href="#tienda" data-ir="comoFunciona" data-sec="como">
          {n.comoFunciona}
        </a>
        <a href="#mas" data-sec="incluye">
          {n.ademas}
        </a>
        <a href="#preguntas" data-sec="preguntas">
          {n.preguntas}
        </a>
      </nav>
      <div className="flex items-center gap-1">
        <Link href="/login" className="bx bx-u hidden h-10 items-center rounded-full px-4 text-sm font-medium text-white no-underline sm:inline-flex">
          {t.entrar}
        </Link>
        <a href="#lista" data-cta="barra_lista" data-iman className={`${estiloBotonKora("primario")} bx bx-p no-underline`}>
          <Rodar>{t.escenario.hero.botonCorto}</Rodar>
          <span aria-hidden="true" className="bx-fl">
            <span>↗</span>
          </span>
        </a>
      </div>
    </header>
  );
}

/**
 * El cierre: la lista de espera en una tarjeta blanca centrada. En escritorio con movimiento la barra de arriba crece hasta ser esta
 * tarjeta (movimientoCierre.ts) y de fondo se arma un mosaico de píxeles que se enciende donde pasa el cursor. El formulario lo pone la ruta.
 */
export function Cierre({ formulario }: { formulario: ReactNode }) {
  const c = t.cierre;
  return (
    <>
      <section id="lista" data-entrada="cierre" data-cierre className="relative z-20 flex min-h-svh items-center overflow-hidden bg-violeta-3 py-[clamp(72px,9vw,120px)] text-tinta-12">
        <canvas aria-hidden="true" data-pixeles className="pointer-events-none absolute inset-0 size-full" />
        <div className={`${COLUMNA} relative z-10 flex w-full justify-center`}>
          <div data-ticket className="w-full max-w-[680px] [perspective:1100px]">
            <div data-ticket-in className="rounded-[28px] border border-white/10 bg-tinta-12 px-[clamp(22px,4vw,48px)] py-[clamp(26px,4.4vh,46px)] text-center text-white shadow-[0_50px_90px_-40px_rgb(30_20_88/0.55)]">
              <p data-card-item className="m-0 mx-auto inline-flex rounded-full bg-lima-9 px-3.5 py-1.5 text-[12px] font-bold uppercase tracking-[0.16em] text-tinta-12">
                {c.ticket.etiqueta}
              </p>
              <h2 data-letras data-card-item className="m-0 mt-3 [text-wrap:balance] font-heading text-[clamp(34px,min(4.6vw,6.8vh),60px)] font-normal leading-[0.98] tracking-[-0.03em]">
                <Letras texto={c.titulo} />
              </h2>
              <p data-card-item className="m-0 mx-auto mt-3 max-w-[28em] text-[clamp(15px,1.2vw,17px)] leading-relaxed text-white/70">
                {c.apoyo}
              </p>
              <div data-card-item className="mt-[clamp(16px,3vh,28px)] text-left">
                {formulario}
              </div>
              <p data-card-item className="m-0 mt-4 text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-white/45">
                {c.ticket.pie}
              </p>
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
            <Link href="/ayuda" className="bx-l text-white/75 hover:text-white">
              {textos.pie.ayuda}
            </Link>
            <Link href="/privacidad" className="bx-l text-white/75 hover:text-white">
              {textos.pie.privacidad}
            </Link>
            <Link href="/terminos" className="bx-l text-white/75 hover:text-white">
              {textos.pie.terminos}
            </Link>
            <a href={`mailto:${textos.pie.correo}`} className="bx-l text-white/75 hover:text-white">
              {textos.pie.correo}
            </a>
          </nav>
          <span>{textos.pie.derechos}</span>
        </div>
      </footer>
    </>
  );
}
