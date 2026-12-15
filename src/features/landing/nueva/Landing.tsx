import Image from "next/image";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import { FormLista } from "./FormLista";
import { Movimiento } from "./Movimiento";
import { Chat, Funciones, Mas, Muestra, Precios, Preguntas } from "./Secciones";
import { FOTO, type Muestras } from "./tipos";
import "./nueva.css";

const H2 = "text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.02] tracking-tight text-balance";

export function Landing({ muestras, conSesion }: { muestras: Muestras; conSesion: boolean }) {
  const h = t.hero;
  const e = t.escenas;
  const enlace = "/c/barro-y-sol";

  /** El encabezado de cada escena: las líneas entran una por una */
  const cabeza = ({ titulo, texto }: { titulo: string; texto: string }) => (
    <div className="ln-cabeza">
      <h2 data-linea className={H2}>
        {titulo}
      </h2>
      <p data-linea className="mx-auto mt-4 max-w-[34rem] text-lg text-muted-foreground">
        {texto}
      </p>
    </div>
  );

  return (
    <Movimiento>
      <header className="absolute inset-x-0 top-0 z-30 mx-auto flex h-20 max-w-[80rem] items-center gap-6 px-5">
        <Link href="/landing-nueva" aria-label="Kora" className="mr-auto">
          <Logo />
        </Link>
        <a href="#funciones" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.funciones}</a>
        <a href="#precios" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.precios}</a>
        <a href="#preguntas" className="text-sm font-semibold hover:underline max-md:hidden">{t.menu.preguntas}</a>
        <Link href={conSesion ? "/inicio" : "/login"} className="text-sm font-semibold hover:underline">
          {t.entrar}
        </Link>
        <a href="#lista" className="rounded-full bg-primary px-5 py-3 text-sm font-bold text-primary-foreground max-sm:hidden">
          {t.unirmeCorto}
        </a>
      </header>

      <main>
        {/* La historia: en pantallas anchas se fija y cada escena nace de la anterior; en el celular van apiladas */}
        <section data-historia className="ln-historia">
          <div data-escena className="ln-escena">
            <div className="ln-cabeza">
              <p data-linea className="mb-5 text-sm font-bold text-primary">
                {h.etiqueta}
              </p>
              <h1 data-linea className="mx-auto max-w-[18ch] text-[clamp(2.75rem,5.6vw,5.25rem)] leading-[0.98] tracking-tight text-balance">
                {h.titulo}
              </h1>
              <div data-linea className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
                <a href="#lista" className="rounded-full bg-primary px-8 py-4 font-bold text-primary-foreground hover:bg-primary-hover">
                  {t.unirme}
                </a>
                <span className="text-sm text-muted-foreground">{h.nota}</span>
              </div>
            </div>
            <div data-pantalla className="ln-pantalla">
              <ul aria-label={h.fotos} className="ln-fotos">
                {["aretes", "vela", "taza", "bolsa", "maceta"].map((n, i) => (
                  <li key={n} data-entra className={`ln-foto ln-foto-${i}`}>
                    <Image
                      src={`/landing/nueva/${n}.webp`}
                      alt=""
                      fill
                      loading="eager"
                      sizes="(min-width: 1024px) 260px, 33vw"
                      className="object-cover"
                      data-viaja={n === "taza" ? "" : undefined}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div data-escena className="ln-escena">
            {cabeza(e.desorden)}
            <div data-pantalla className="ln-pantalla">
              <ul className="ln-mensajes">
                {t.mensajes.map((m) => (
                  <li key={m.quien} data-entra className="rounded-3xl rounded-bl-md border border-linea bg-superficie px-6 py-4 shadow-lg">
                    <b className="block text-sm text-primary">{m.quien}</b>
                    <span className="text-lg">{m.dice}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div data-escena className="ln-escena">
            {cabeza(e.enlace)}
            <div data-pantalla className="ln-pantalla">
              <Muestra className="w-full max-w-[50rem]">
                <div data-entra className="ln-navegador text-texto">
                  <p className="border-b border-linea bg-gris-100 px-4 py-3 text-center text-sm font-semibold">{enlace}</p>
                  {muestras.vitrina}
                </div>
              </Muestra>
            </div>
          </div>

          <div data-escena className="ln-escena">
            {cabeza(e.pedidos)}
            <div data-pantalla className="ln-pantalla">
              <div data-escala="1.3" className="ln-pedidos text-texto">
                <Muestra>
                  <div data-entra>{muestras.pedidos}</div>
                </Muestra>
              </div>
            </div>
          </div>

          <div data-escena className="ln-escena">
            {cabeza(e.ganancia)}
            <div data-pantalla className="ln-pantalla">
              <div className="flex w-full max-w-[60rem] flex-wrap items-center justify-center gap-8">
                <div className="relative size-64 shrink-0 overflow-hidden rounded-[2rem] shadow-2xl lg:size-80">
                  <Image src={FOTO} alt={t.ejemplo.foto} fill sizes="320px" className="object-cover" data-viaja="" />
                </div>
                <dl className="flex flex-col gap-3">
                  {t.cuenta.map((c, i) => (
                    <div
                      key={c.nombre}
                      data-entra
                      className={`flex w-72 items-baseline justify-between gap-6 rounded-3xl px-7 py-4 ${i === 2 ? "bg-accent text-accent-foreground" : "border border-linea bg-superficie"}`}
                    >
                      <dt className="text-lg">{c.nombre}</dt>
                      <dd className="font-heading text-5xl">{c.monto}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {/* La taza que viaja de una escena a otra (solo con la historia fijada) */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img data-viajera src={FOTO} alt="" aria-hidden="true" className="ln-viajera" />
        </section>

        <Funciones muestras={muestras} />
        <Chat />
        <Mas />
        <Precios />
        <Preguntas />

        <section id="lista" className="ln-lista bg-primary px-5 py-24 text-primary-foreground">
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
