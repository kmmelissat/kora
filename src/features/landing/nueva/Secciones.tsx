import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { landingNueva as t } from "@/lib/textos/landingNueva";

const H2 = "text-[clamp(2.25rem,5vw,4rem)] leading-[1.02] tracking-tight text-balance";

export function Chat() {
  const k = t.kori;
  return (
    <section data-chat data-onda className="bg-tinta-12 px-5 py-24 text-white">
      <div className="mx-auto grid max-w-[78rem] items-start gap-12 lg:grid-cols-2">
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

const COLORES_FICHA = ["bg-lima-9", "bg-celeste-7", "bg-violeta-9 text-white", "bg-turquesa-7", "bg-coral", "bg-crema"];

export function Mas() {
  return (
    <section className="cuadricula px-5 py-28">
      <div className="mx-auto max-w-[78rem]">
        <p className="mono-et text-primary">Y no es todo</p>
        <h2 data-titulo className={`${H2} mt-3`}>
          {t.mas.titulo}
        </h2>
        <ul className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {t.mas.lista.map((x, i) => (
            <li key={x.titulo} data-ficha className={`ln-ficha ${COLORES_FICHA[i % COLORES_FICHA.length]}`}>
              <span className="mono-et opacity-70">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h3 className="font-heading text-3xl leading-none tracking-tight md:text-4xl">{x.titulo}</h3>
                <p className="mt-3 text-base opacity-80">{x.texto}</p>
              </div>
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
    <section id="precios" data-onda className="bg-tinta-12 px-5 py-28 text-white">
      <div className="mx-auto max-w-[78rem]">
        <p className="mono-et mb-3 text-lima-9">Precios de lanzamiento</p>
        <h2 data-titulo className={`${H2} max-w-[14ch]`}>
          {p.titulo}
        </h2>
        <p className="mt-4 max-w-[30rem] text-lg text-white/75">{p.texto}</p>
        <div className="pr-planes mt-14">
          {p.planes.map((x) => (
            <article key={x.nombre} data-sube className="pr-plan" data-destacado={x.destacado || undefined}>
              <h3 className="flex items-center justify-between text-xl font-bold">
                {x.nombre}
                {x.destacado ? <span className="rounded-full bg-lima-9 px-3 py-1 text-sm text-tinta-12">Para empezar a vender</span> : null}
              </h3>
              <p className="mt-6 font-heading text-[clamp(4.5rem,9vw,8rem)] leading-none tracking-tight">
                <span data-precio={x.precio}>{x.precio}</span>
                <span className="font-sans text-base font-normal opacity-70">{p.mes}</span>
              </p>
              <p className="mt-2 min-h-10 text-sm opacity-70">{x.nota}</p>
              <ul className="mt-6">
                {x.lista.map((l) => (
                  <li key={l} className="flex gap-3 border-t border-white/15 py-3">
                    <Icon nombre="check" className="mt-1 size-4 shrink-0 text-lima-9" strokeWidth={3} />
                    {l}
                  </li>
                ))}
              </ul>
              <a href="#lista" className="pr-boton">
                {t.unirme}
              </a>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Preguntas() {
  return (
    <section id="preguntas" className="cuadricula px-5 py-28">
      <div className="mx-auto grid max-w-[78rem] gap-10 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
      <div className="lg:sticky lg:top-24 lg:self-start">
        <h2 data-titulo className={H2}>
          {t.preguntas.titulo}
        </h2>
        <Image src="/kora/kori-senala.svg" alt="" width={180} height={180} unoptimized className="mt-8 w-32 max-lg:hidden" />
      </div>
      <div>
        {t.preguntas.lista.map(([p, r], i) => (
          <details key={p} name="preguntas" className="pg-fila group" open={i === 0}>
            <summary className="flex cursor-pointer list-none items-baseline gap-5 py-6">
              <span className="w-8 shrink-0 text-sm font-bold text-primary">{String(i + 1).padStart(2, "0")}</span>
              <span className="flex-1 font-heading text-2xl leading-tight tracking-tight md:text-4xl">{p}</span>
              <span className="pg-mas" aria-hidden="true" />
            </summary>
            <p className="pb-7 pl-[3.25rem] text-lg text-muted-foreground">{r}</p>
          </details>
        ))}
      </div>
      </div>
    </section>
  );
}
