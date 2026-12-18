import Link from "next/link";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import { FormLista } from "./FormLista";
import { Historia } from "./Historia";
import { Movimiento } from "./Movimiento";
import { Antes, Problema } from "./Relato";
import { Chat, Mas, Precios, Preguntas } from "./Secciones";
import type { Muestras } from "./tipos";
import "./nueva.css";

const FICHAS_FINAL = ["bg-lima-9", "bg-celeste-7", "bg-white/90", "bg-coral", "bg-turquesa-7", "bg-violeta-11", "bg-crema", "bg-lima-9", "bg-celeste-7", "bg-coral", "bg-white/90", "bg-turquesa-7"];

export function Landing({ muestras, conSesion }: { muestras: Muestras; conSesion: boolean }) {
  return (
    <Movimiento>
      <header className="absolute inset-x-0 top-0 z-30 mx-auto flex h-20 w-[min(var(--tb-ancho,78rem),94%)] items-center gap-6 text-tinta-12">
        <Link href="/landing-nueva" aria-label="Kora" className="mr-auto">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kora/logo.svg" alt="" className="h-9 w-auto" />
        </Link>
        <a href="#funciones" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.funciones}</a>
        <a href="#precios" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.precios}</a>
        <a href="#preguntas" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.preguntas}</a>
        <Link href={conSesion ? "/inicio" : "/login"} className="text-sm font-semibold hover:underline">
          {t.entrar}
        </Link>
        <a href="#lista" className="rounded-full bg-violeta-9 px-5 py-3 text-sm font-bold text-white max-sm:hidden">
          {t.unirmeCorto}
        </a>
      </header>

      <main>
        <Historia muestras={muestras} />

        <Problema />
        <Antes />
        <Chat />
        <Mas />
        <Precios />
        <Preguntas />

        <section id="lista" data-onda className="ln-lista bg-primary px-5 py-24 text-primary-foreground">
          <div aria-hidden="true" data-fichas className="mx-auto mb-14 grid max-w-[78rem] grid-cols-6 gap-1.5 md:grid-cols-12">
            {FICHAS_FINAL.map((c, i) => (
              <i key={i} className={`aspect-square rounded-2xl ${c}`} />
            ))}
          </div>
          <div className="mx-auto flex max-w-[40rem] flex-col items-center gap-6 text-center">
            <h2 data-titulo className="text-[clamp(2.5rem,7vw,5.5rem)] leading-none">
              {t.lista.titulo}
            </h2>
            <p className="text-lg">{t.lista.texto}</p>
            <FormLista />
          </div>
        </section>
      </main>
    </Movimiento>
  );
}
