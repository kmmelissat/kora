import Image from "next/image";
import type { ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import type { Muestras } from "./tipos";

const H2 = "text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] tracking-tight text-balance";

/** Una muestra de solo lectura: se ve, pero no se toca ni se enfoca. */
export function Muestra({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div inert className={className}>
      {children}
    </div>
  );
}

export function Funciones({ muestras }: { muestras: Muestras }) {
  const f = t.funciones;
  const escena: Record<(typeof f.lista)[number]["id"], ReactNode> = {
    catalogo: muestras.catalogo,
    inventario: muestras.inventario,
    pedidos: muestras.pedidos,
    envios: muestras.envio,
    ganancia: muestras.balance,
  };
  const fondos = ["bg-violeta-3", "bg-superficie border border-linea", "bg-violeta-3", "bg-superficie border border-linea", "bg-violeta-3"];
  return (
    <section id="funciones" className="px-4 py-24 lg:px-6">
      <h2 data-titulo className={`${H2} mx-auto max-w-[20ch] text-center`}>
        {f.titulo}
      </h2>
      <div className="mx-auto mt-14 flex max-w-[80rem] flex-col gap-6">
        {f.lista.map((x, i) => (
          <article key={x.id} data-carta className={`ln-carta ${fondos[i]}`} style={{ top: `${1 + i * 0.75}rem` }}>
            <div className="ln-carta-texto">
              <h3 className="font-heading text-5xl leading-none tracking-tight lg:text-6xl">{x.nombre}</h3>
              <p className="mt-3 text-2xl leading-tight font-semibold">{x.titulo}</p>
              <p className="mt-6 text-xs font-bold tracking-widest uppercase opacity-70">{f.resuelve}</p>
              <p className="mt-1 text-xl">{x.resuelve}</p>
              <ul className="mt-5 flex flex-col gap-2.5">
                {x.puntos.map((p) => (
                  <li key={p} className="flex gap-3">
                    <Icon nombre="check" className="mt-1 size-4 shrink-0" strokeWidth={3} />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
            <div className="ln-lupa">
              <div data-foco>
                <Muestra className={`ln-foco ln-foco-${x.id}`}>{escena[x.id]}</Muestra>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

export function Chat() {
  const k = t.kori;
  return (
    <section data-chat className="bg-tinta-12 px-5 py-24 text-white">
      <div className="mx-auto grid max-w-[72rem] items-start gap-12 lg:grid-cols-2">
        <div className="lg:sticky lg:top-24">
          <h2 data-titulo className={H2}>
            {k.titulo}
          </h2>
          <p className="mt-5 max-w-[30rem] text-lg text-white/75">{k.texto}</p>
          <Image src="/kora/kori-saludo.svg" alt="" width={180} height={180} unoptimized className="mt-8 w-36" />
        </div>
        <ol className="flex flex-col gap-3">
          {k.mensajes.map((m) => (
            <li key={m.tu} className="flex flex-col gap-3">
              <p data-globo className="ml-auto max-w-[85%] rounded-3xl rounded-br-md bg-primary px-5 py-3 text-lg">
                {m.tu}
              </p>
              <div data-globo className="max-w-[85%] rounded-3xl rounded-bl-md bg-white px-5 py-3 text-tinta-12">
                <p>{m.kora}</p>
                <span className="mt-1 block text-sm font-bold text-primary">{k.deshacer}</span>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function Mas() {
  return (
    <section className="px-5 py-24">
      <div className="mx-auto max-w-[72rem]">
        <h2 data-titulo className={H2}>
          {t.mas.titulo}
        </h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.mas.lista.map((x) => (
            <li key={x.titulo} data-sube className="rounded-3xl border border-linea bg-superficie p-7">
              <span className="flex size-12 items-center justify-center rounded-2xl bg-violeta-3 text-primary">
                <Icon nombre={x.icono} className="size-6" />
              </span>
              <h3 className="mt-5 text-2xl">{x.titulo}</h3>
              <p className="mt-2 text-muted-foreground">{x.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Precios() {
  const p = t.precios;
  return (
    <section id="precios" className="bg-violeta-3 px-5 py-24">
      <div className="mx-auto max-w-[72rem] text-center">
        <h2 data-titulo className={H2}>
          {p.titulo}
        </h2>
        <p className="mt-4 text-lg">{p.texto}</p>
        <div className="mt-12 grid gap-4 text-left lg:grid-cols-3 lg:items-center">
          {p.planes.map((x) => (
            <div key={x.nombre} data-sube className={`rounded-[2rem] p-8 ${x.destacado ? "bg-violeta-12 text-white lg:py-12" : "bg-superficie"}`}>
              <h3 className="text-2xl">{x.nombre}</h3>
              <p className="mt-3 font-heading text-6xl">
                {x.precio}
                <span className="font-sans text-base">{p.mes}</span>
              </p>
              <p className="mt-2 text-sm">{x.nota}</p>
              <ul className="mt-6 flex flex-col gap-2.5">
                {x.lista.map((l) => (
                  <li key={l} className="flex gap-3">
                    <Icon nombre="check" className={`mt-1 size-4 shrink-0 ${x.destacado ? "text-lima-9" : "text-primary"}`} strokeWidth={3} />
                    {l}
                  </li>
                ))}
              </ul>
              <a href="#lista" className={`mt-8 block rounded-full py-4 text-center font-bold ${x.destacado ? "bg-accent text-accent-foreground" : "bg-primary text-primary-foreground"}`}>
                {t.unirme}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Preguntas() {
  return (
    <section id="preguntas" className="px-5 py-24">
      <h2 data-titulo className={`${H2} text-center`}>
        {t.preguntas.titulo}
      </h2>
      <div className="mx-auto mt-12 flex max-w-[46rem] flex-col gap-3">
        {t.preguntas.lista.map(([p, r]) => (
          <details key={p} name="preguntas" className="group rounded-3xl border border-linea bg-superficie px-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-5 text-lg font-semibold">
              {p}
              <Icon nombre="mas" className="size-5 shrink-0 transition-transform group-open:rotate-45" />
            </summary>
            <p className="pb-5 text-muted-foreground">{r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
