import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { textos } from "@/lib/textos";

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

/** Lo que más hace Kora, como una lista de texto bien puesta (no una cuadrícula de tarjetas). */
export function Funciones() {
  return (
    <section id="funciones" className="bg-tinta-2 py-[clamp(72px,10vw,144px)] text-noche-1">
      <div className={`${COLUMNA} grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20`}>
        <div className="lg:sticky lg:top-32 lg:self-start">
          <p data-rev className={etiqueta}>
            {hi.funciones.etiqueta}
          </p>
          <h2 data-rev className={`${h2} max-w-[12em]`}>
            {hi.funciones.titulo}
          </h2>
        </div>
        <ol className="m-0 flex list-none flex-col p-0">
          {e.funciones.map((f, i) => (
            <li key={f.clave} data-rev className="group grid grid-cols-[3rem_1fr] gap-x-4 border-t border-noche-1/15 py-7 last:border-b">
              <span className="pt-2 font-heading text-[15px] text-tinta-10">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="m-0 font-heading text-[clamp(26px,2.6vw,38px)] font-normal leading-tight transition-colors group-hover:text-violeta-9">{f.titulo}</h3>
                <p className="m-0 mt-2 max-w-[32em] text-[clamp(15px,1.15vw,17px)] leading-relaxed text-tinta-11">{f.frase}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Antes y con Kora: dos columnas que se leen en paralelo, fila por fila. */
export function Contraste() {
  const { antes, con, titulo } = e.antesYConKora;
  return (
    <section className="bg-noche-1 py-[clamp(72px,10vw,144px)] text-white">
      <div className={COLUMNA}>
        <p data-rev className={etiqueta}>
          {hi.contraste.etiqueta}
        </p>
        <h2 data-rev className={`${h2} sr-only`}>
          {titulo}
        </h2>
        <div className="grid gap-x-16 gap-y-12 md:grid-cols-2">
          <div data-rev>
            <p className="m-0 font-heading text-[clamp(40px,6vw,96px)] leading-none text-white/30" aria-hidden="true">
              {antes.titulo}
            </p>
            <ul className="m-0 mt-8 flex list-none flex-col p-0">
              {antes.lineas.map((l) => (
                <li key={l} className="flex items-center gap-4 border-t border-white/12 py-5 text-[clamp(16px,1.4vw,20px)] text-white/55">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full border border-white/25 text-[13px] leading-none">
                    ×
                  </span>
                  <span className="sr-only">Antes: </span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
          <div data-rev>
            <p className="m-0 font-heading text-[clamp(40px,6vw,96px)] leading-none text-lima-9" aria-hidden="true">
              {con.titulo}
            </p>
            <ul className="m-0 mt-8 flex list-none flex-col p-0">
              {con.lineas.map((l) => (
                <li key={l} className="flex items-center gap-4 border-t border-white/12 py-5 text-[clamp(16px,1.4vw,20px)] font-medium">
                  <span aria-hidden="true" className="grid size-6 shrink-0 place-items-center rounded-full bg-lima-9 text-[13px] font-bold leading-none text-lima-12">
                    ✓
                  </span>
                  <span className="sr-only">Con Kora: </span>
                  {l}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Quién la hace y por qué es beta: sin testimonios ni cifras inventadas, solo lo que es verdad y cómo va hoy. */
export function Quien() {
  const q = hi.quien;
  return (
    <section className="bg-violeta-11 py-[clamp(72px,10vw,144px)] text-white">
      <div className={`${COLUMNA} grid items-start gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-24`}>
        <div>
          <p data-rev className={etiqueta}>
            {q.etiqueta}
          </p>
          <h2 data-rev className={`${h2} max-w-[14em]`}>
            {q.titulo}
          </h2>
          <div className="mt-8 flex max-w-[34em] flex-col gap-4">
            {q.parrafos.map((p) => (
              <p key={p} data-rev className="m-0 text-[clamp(16px,1.3vw,19px)] leading-relaxed text-white/80">
                {p}
              </p>
            ))}
          </div>
        </div>
        <div data-rev className="rounded-[24px] bg-white p-6 text-noche-1 shadow-[0_40px_70px_-30px_rgb(14_31_43/0.7)] sm:p-8">
          <p className="m-0 font-heading text-[22px]">{q.panel.titulo}</p>
          <ul className="m-0 mt-5 flex list-none flex-col p-0">
            {e.funciones.map((f) => (
              <li key={f.clave} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium">
                {f.titulo}
                <span className="rounded-full bg-turquesa-3 px-3 py-1 text-[12px] font-bold text-turquesa-12">{q.panel.listo}</span>
              </li>
            ))}
            {q.panel.filasPronto.map((f) => (
              <li key={f} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium text-tinta-11">
                {f}
                <span className="rounded-full bg-lima-4 px-3 py-1 text-[12px] font-bold text-lima-12">{q.panel.pronto}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

/** El cierre: el mismo botón de siempre, ahora como formulario. El formulario lo pone la ruta. */
export function Cierre({ formulario }: { formulario: ReactNode }) {
  const c = t.cierre;
  return (
    <>
      <section id="lista" className="bg-noche-1 py-[clamp(72px,10vw,144px)] text-white">
        <div className={`${COLUMNA} grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20`}>
          <div>
            <h2 data-rev className="m-0 text-balance font-heading text-[clamp(38px,5.2vw,78px)] font-normal leading-[1.02] tracking-[-0.025em]">
              {c.titulo}
            </h2>
            <p data-rev className="m-0 mt-6 max-w-[26em] text-[clamp(16px,1.3vw,20px)] leading-relaxed text-white/75">
              {c.apoyo}
            </p>
          </div>
          <div data-rev className="rounded-[28px] bg-superficie p-6 text-texto shadow-[0_40px_80px_-30px_rgb(0_0_0/0.6)] sm:p-8">
            {formulario}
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
