import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { textos } from "@/lib/textos";
import { MiniFuncion, FONDO_MINI } from "./MiniFunciones";
import { IcoCheck } from "./Iconos";
import { Letras, Palabras } from "./Palabras";

const t = textos.landing;
const e = t.escenas;
const hi = t.historia;

const COLUMNA = "mx-auto w-full max-w-[1240px] px-[clamp(20px,5vw,64px)]";
const etiqueta = "m-0 mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] opacity-70";
const h2 = "m-0 text-balance font-heading text-[clamp(32px,3.9vw,58px)] font-normal leading-[1.04] tracking-[-0.02em]";

/** La barra de arriba: flota sobre la página, con la marca, tres anclas y el botón de siempre. */
export function Cabecera() {
  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-4">
      <div className="mx-auto flex h-14 max-w-[1100px] items-center justify-between gap-4 rounded-full bg-white/85 pl-5 pr-2 text-noche-1 shadow-[0_10px_30px_-14px_rgb(14_31_43/0.4),0_0_0_1px_rgb(14_31_43/0.06)] backdrop-blur-md">
        <Link href="/" aria-label={textos.nombre} className="flex items-center">
          <Image src="/kora/logo.svg" alt="" width={86} height={28} priority className="h-7 w-auto" />
        </Link>
        <nav aria-label={textos.nombre} className="hidden items-center gap-7 text-[14px] font-medium md:flex">
          <a href="#como" className="text-noche-1/75 no-underline transition-colors hover:text-noche-1">
            {hi.nav.como}
          </a>
          <a href="#funciones" className="text-noche-1/75 no-underline transition-colors hover:text-noche-1">
            {hi.nav.funciones}
          </a>
          <a href="#preguntas" className="text-noche-1/75 no-underline transition-colors hover:text-noche-1">
            {hi.nav.preguntas}
          </a>
        </nav>
        <div className="flex items-center gap-1.5">
          <Link href="/login" className="hidden h-10 items-center rounded-full px-4 text-[14px] font-semibold text-noche-1 no-underline hover:bg-noche-1/5 sm:inline-flex">
            {t.entrar}
          </Link>
          <a href="#lista" className="inline-flex h-10 items-center rounded-full bg-noche-1 px-4 text-[14px] font-semibold text-white no-underline transition-colors hover:bg-violeta-9">
            {e.botonCorto}
          </a>
        </div>
      </div>
    </header>
  );
}

/**
 * Lo que más hace Kora: la lista a la izquierda y, a la derecha, un escenario que cambia de miniatura según la función que
 * va pasando por el centro de la pantalla. En celular cada función trae su miniatura abajo.
 */
export function Funciones() {
  return (
    <section id="funciones" className="relative z-20 bg-tinta-2 pb-[clamp(72px,10vw,144px)] pt-[clamp(72px,9vw,128px)] text-noche-1">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-[69px] h-[70px] overflow-hidden">
        <svg data-onda viewBox="0 0 2880 70" preserveAspectRatio="none" className="block h-full w-[200%] text-tinta-2" fill="currentColor">
          {[0, 1440].map((x) => (
            <path key={x} transform={`translate(${x} 0)`} d="M0 70V38C120 4 240 4 360 38S600 72 720 38S960 4 1080 38S1320 72 1440 38V70Z" />
          ))}
        </svg>
      </div>
      <div className={COLUMNA}>
        <p data-rev className={etiqueta}>
          {hi.funciones.etiqueta}
        </p>
        <h2 data-palabras="mascara" className={`${h2} max-w-[13em]`}>
          <Palabras texto={hi.funciones.titulo} />
        </h2>
        <div className="mt-14 grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[1fr_1fr] lg:gap-20">
          <ol className="m-0 flex list-none flex-col p-0">
            {e.funciones.map((f, i) => (
              <li key={f.clave} data-func={i} className="group relative py-9 lg:flex lg:min-h-[44vh] lg:flex-col lg:justify-center">
                <span aria-hidden="true" data-linea className="absolute inset-x-0 top-0 h-px origin-left bg-noche-1/20" />
                <span className="font-heading text-[15px] text-tinta-10">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="m-0 mt-2 font-heading text-[clamp(30px,3.2vw,48px)] font-normal leading-tight">{f.titulo}</h3>
                <p className="m-0 mt-3 max-w-[30em] text-[clamp(15px,1.2vw,18px)] leading-relaxed text-tinta-11">{f.frase}</p>
                <div className={`mt-6 h-[500px] overflow-hidden rounded-[28px] p-5 lg:hidden ${FONDO_MINI[f.clave]}`}>
                  <MiniFuncion clave={f.clave} />
                </div>
              </li>
            ))}
          </ol>
          <div className="relative hidden lg:block">
            <div data-escenario className="sticky top-[calc(50svh-250px)] h-[500px]">
              {e.funciones.map((f, i) => (
                <div key={f.clave} data-mini={i} className={`absolute inset-0 overflow-hidden rounded-[36px] p-7 shadow-[0_40px_70px_-34px_rgb(14_31_43/0.55)] ${FONDO_MINI[f.clave]}`}>
                  <MiniFuncion clave={f.clave} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Antes y con Kora: cada nota del antes se tacha y, al lado, aparece lo que pasa con Kora. */
export function Contraste() {
  const { antes, con, titulo } = e.antesYConKora;
  const giros = ["-rotate-[1.6deg]", "rotate-[1.2deg]", "-rotate-[0.8deg]"];
  return (
    <section data-entrada="iris" className="relative z-20 overflow-hidden bg-tinta-2 py-[clamp(72px,10vw,144px)] text-white">
      <div aria-hidden="true" data-capa className="absolute inset-0 bg-noche-1" />
      <div className={`${COLUMNA} relative`}>
        <p data-rev className={etiqueta}>
          {hi.contraste.etiqueta}
        </p>
        <h2 className="sr-only">{titulo}</h2>
        <div aria-hidden="true" className="hidden grid-cols-[1fr_72px_1fr] gap-4 md:grid">
          <p data-rev className="m-0 font-heading text-[clamp(36px,5vw,76px)] leading-none text-white/30">
            {antes.titulo}
          </p>
          <span />
          <p data-rev className="m-0 font-heading text-[clamp(36px,5vw,76px)] leading-none text-lima-9">
            {con.titulo}
          </p>
        </div>
        <div className="mt-10 flex flex-col gap-6 md:gap-8">
          {antes.lineas.map((linea, i) => (
            <div key={linea} data-par className="grid items-center gap-3 md:grid-cols-[1fr_72px_1fr] md:gap-4">
              <div data-nota className={`relative rounded-[8px] bg-lima-4 px-6 py-5 text-noche-1 shadow-[0_22px_34px_-18px_rgb(0_0_0/0.7)] ${giros[i % giros.length]}`}>
                <span aria-hidden="true" className="absolute -top-2.5 left-1/2 h-5 w-16 -translate-x-1/2 -rotate-2 rounded-[3px] bg-white/55" />
                <p className="relative m-0 inline-block font-heading text-[clamp(20px,2.1vw,30px)] leading-snug">
                  <span className="sr-only">Antes: </span>
                  {linea}
                  <span aria-hidden="true" data-tacha className="absolute -left-1 right-[-4px] top-1/2 h-[3px] origin-left -rotate-1 rounded-full bg-peligro-9" />
                </p>
              </div>
              <svg aria-hidden="true" viewBox="0 0 72 24" className="hidden w-full text-lima-9 md:block">
                <path data-flecha d="M2 12h62M54 3l10 9-10 9" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
              </svg>
              <div data-ok className="flex items-center gap-4 rounded-[22px] border border-lima-9/40 bg-lima-9/10 px-6 py-5">
                <span aria-hidden="true" data-check className="grid size-9 shrink-0 place-items-center rounded-full bg-lima-9 text-lima-12">
                  <IcoCheck tamano={18} />
                </span>
                <p className="m-0 text-[clamp(17px,1.6vw,22px)] font-semibold leading-snug">
                  <span className="sr-only">Con Kora: </span>
                  {con.lineas[i]}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Quién la hace y por qué es beta: sin testimonios ni cifras inventadas, solo lo que es verdad y cómo va hoy. */
export function Quien() {
  const q = hi.quien;
  return (
    <section data-entrada="cortina" className="relative z-20 overflow-hidden bg-noche-1 py-[clamp(72px,10vw,144px)] text-white">
      <div aria-hidden="true" data-capa className="absolute inset-0 bg-violeta-11" />
      <div className={`${COLUMNA} relative grid items-start gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24`}>
        <div>
          <p data-rev className={etiqueta}>
            {q.etiqueta}
          </p>
          <h2 data-palabras="desenfoque" className={`${h2} max-w-[14em]`}>
            <Palabras texto={q.titulo} />
          </h2>
          <div className="mt-8 flex max-w-[34em] flex-col gap-4">
            {q.parrafos.map((p) => (
              <p key={p} data-rev className="m-0 text-[clamp(16px,1.3vw,19px)] leading-relaxed text-white/80">
                {p}
              </p>
            ))}
          </div>
        </div>
        <div className="relative">
          <div aria-hidden="true" data-sello className="absolute -right-3 -top-12 z-10 size-[124px] sm:-right-8">
            <div data-giro className="size-full">
              <svg viewBox="0 0 124 124" className="size-full">
                <circle cx="62" cy="62" r="60" fill="var(--color-lima-9)" />
                <path id="sello-curva" d="M62 62 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" fill="none" />
                <text fontSize="11.5" fontWeight="700" letterSpacing="1.6" fill="var(--color-noche-1)" className="uppercase">
                  <textPath href="#sello-curva" textLength="272" lengthAdjust="spacing">
                    {q.sello}
                  </textPath>
                </text>
              </svg>
            </div>
            <Image src="/kora/icono-192.png" alt="" width={40} height={40} className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-[11px]" />
          </div>
          <div data-rev data-panel className="rounded-[24px] bg-white p-6 text-noche-1 shadow-[0_40px_70px_-30px_rgb(0_0_0/0.7)] sm:p-8">
            <p className="m-0 font-heading text-[22px]">{q.panel.titulo}</p>
            <ul className="m-0 mt-5 flex list-none flex-col p-0">
              {e.funciones.map((f) => (
                <li key={f.clave} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium">
                  {f.titulo}
                  <span data-pop className="inline-flex items-center gap-1 rounded-full bg-turquesa-3 px-3 py-1 text-[12px] font-bold text-turquesa-12">
                    <IcoCheck tamano={12} />
                    {q.panel.listo}
                  </span>
                </li>
              ))}
              {q.panel.filasPronto.map((f) => (
                <li key={f} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium text-tinta-11">
                  {f}
                  <span data-pop className="rounded-full bg-lima-4 px-3 py-1 text-[12px] font-bold text-lima-12">
                    {q.panel.pronto}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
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
                    <p className="m-0 text-[11px] font-bold uppercase tracking-[0.18em] text-texto-2">{c.ticket.etiqueta}</p>
                    <p className="m-0 mt-1 font-heading text-[26px] leading-tight">{c.ticket.titulo}</p>
                  </div>
                  <span aria-hidden="true" className="mt-1 h-10 w-24 shrink-0 text-noche-1 [background:repeating-linear-gradient(90deg,currentColor_0_2px,transparent_2px_5px,currentColor_5px_6px,transparent_6px_9px,currentColor_9px_12px,transparent_12px_14px)]" />
                </div>
                <span aria-hidden="true" className="my-5 block border-t-2 border-dashed border-linea" />
                {formulario}
                <span aria-hidden="true" className="mt-6 block border-t-2 border-dashed border-linea" />
                <p className="m-0 mt-3 text-center text-[12px] font-semibold uppercase tracking-[0.16em] text-texto-2">{c.ticket.pie}</p>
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
