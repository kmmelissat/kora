import { VidrioNav } from "./VidrioNav";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { textos } from "@/lib/textos";
import MicroSlats from "./MicroSlats";
import { Letras } from "./Palabras";
import { Rodar } from "./Rodar";

const t = textos.landing;

const COLUMNA = "mx-auto w-full max-w-[1240px] px-[clamp(20px,5vw,64px)]";

/** La barra de arriba: una pastilla corta con la marca, tres enlaces (Cómo funciona, Qué incluye, Preguntas frecuentes), "Entrar" y el botón. */
export function Cabecera() {
  const n = t.escenario.nav;
  return (
    <header data-e="nav" className="esc-nav">
      <VidrioNav />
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
          <Rodar>{t.escenario.hero.boton}</Rodar>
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
 * tarjeta (movimientoCierre.ts) y de fondo hay olas de rendijas que el cursor agita. El formulario lo pone la ruta.
 */
export function Cierre({ formulario }: { formulario: ReactNode }) {
  const c = t.cierre;
  return (
    <>
      <section id="lista" data-entrada="cierre" data-cierre className="relative z-20 flex min-h-svh items-center overflow-hidden bg-noche-1 py-[clamp(72px,9vw,120px)] text-tinta-12">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-[clamp(160px,34vh,340px)] bg-gradient-to-b from-[color-mix(in_srgb,var(--color-violeta-12)_62%,#05030f)] via-[color-mix(in_srgb,var(--color-violeta-12)_62%,#05030f)]/50 to-transparent" />
        <div aria-hidden="true" data-fondo className="pointer-events-none absolute max-lg:hidden inset-0 [mask-image:linear-gradient(to_bottom,transparent,black_28vh)]">
          <MicroSlats preset="swell" color="#6f55f1" glintColor="#8b5cff" backgroundColor="#0e1f2b" slatWidth={10} slatHeight={25} gap={3} roundness={0.75} cursorStrength={1} cursorSize={48} trail={1.4} />
        </div>
        <div className={`${COLUMNA} relative z-10 flex w-full justify-center`}>
          <div data-ticket className="w-full max-w-[680px] [perspective:1100px]">
            <div data-ticket-in className="esc-vidrio-tarjeta relative isolate rounded-[28px] px-[clamp(22px,4vw,48px)] py-[clamp(26px,4.4vh,46px)] text-center text-white">
              <VidrioNav radio={28} />
              <h2 data-letras data-card-item className="m-0 [text-wrap:balance] font-heading text-[clamp(34px,min(4.6vw,6.8vh),60px)] font-normal leading-[0.98] tracking-[-0.03em]">
                <Letras texto={c.titulo} />
              </h2>
              <p data-card-item className="m-0 mx-auto mt-3 max-w-[28em] text-[clamp(15px,1.2vw,17px)] leading-relaxed text-white">
                {c.apoyo}
              </p>
              <div data-card-item className="mt-[clamp(16px,3vh,28px)] text-left">
                {formulario}
              </div>
              <p data-card-item className="m-0 mt-4 text-center text-[14px] font-medium text-white">
                {c.ticket.pie}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
