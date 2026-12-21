import Link from "next/link";
import { textos } from "@/lib/textos";
import { Palabras } from "./Palabras";

const t = textos.landing.preguntas;

/**
 * Las preguntas frecuentes, en grande y sobre lima. Cada una es un <details>: va con teclado y con lector de pantalla, y no necesita
 * JavaScript. Al abrirse, la fila se invierte (noche con letras lima).
 */
export function Preguntas() {
  return (
    <section id="preguntas" data-escena="preguntas" className="relative z-10 overflow-hidden bg-noche-2 text-white">
      <div aria-hidden="true" data-fondo className="absolute inset-0 bg-[color-mix(in_srgb,var(--color-violeta-12)_62%,#05030f)]">
        <div className="absolute inset-0 bg-gradient-to-br from-violeta-8/25 via-transparent to-turquesa-9/15" />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[1] h-[clamp(160px,30vh,320px)] bg-gradient-to-b from-noche-1 to-transparent" />
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-[1] h-[clamp(140px,26vh,280px)] bg-gradient-to-t from-[color-mix(in_srgb,var(--color-violeta-12)_62%,#05030f)] to-transparent" />
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-[clamp(20px,5vw,64px)] py-[clamp(72px,10vw,160px)]">
        <h2 data-palabras="mascara" className="m-0 text-balance font-heading text-[clamp(34px,5.6vw,88px)] font-normal leading-[1] tracking-[-0.03em]">
          <Palabras texto={t.titulo} />
        </h2>
        <div className="mt-[clamp(32px,5vw,80px)] flex flex-col border-b-2 border-white/20">
          {t.items.map((item, i) => (
            <details key={item.pregunta} data-rev className="faq group border-t-2 border-white/20 transition-colors duration-300 open:bg-lima-9 open:text-noche-1">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 px-[clamp(8px,2vw,32px)] py-5 font-heading text-[clamp(18px,1.9vw,28px)] leading-[1.15] tracking-[-0.015em] [&::-webkit-details-marker]:hidden">
                <span className="flex items-baseline gap-[clamp(12px,2vw,32px)] transition-transform duration-300 group-hover:translate-x-2 group-open:text-noche-1">
                  <span aria-hidden="true" className="w-8 shrink-0 font-sans text-[13px] font-bold opacity-60">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.pregunta}
                </span>
                <span aria-hidden="true" className="relative size-[clamp(32px,2.6vw,40px)] shrink-0 rounded-full border-2 border-white/60 transition-colors group-open:border-noche-1 group-open:bg-noche-1">
                  <span className="absolute left-1/2 top-1/2 h-[2px] w-1/2 -translate-x-1/2 bg-white group-open:bg-lima-9" />
                  <span className="absolute left-1/2 top-1/2 h-1/2 w-[2px] -translate-y-1/2 bg-white transition-transform duration-200 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="m-0 max-w-[40em] px-[clamp(8px,2vw,32px)] pb-9 pl-[calc(clamp(8px,2vw,32px)+clamp(44px,3.6vw,64px))] text-[clamp(15px,1.15vw,18px)] leading-relaxed text-noche-1/90">{item.respuesta}</p>
            </details>
          ))}
        </div>
        <Link data-rev href="/privacidad" className="bx-l mt-10 inline-block text-[clamp(14px,1.2vw,18px)] font-bold">
          {t.verPrivacidad}
        </Link>
      </div>
    </section>
  );
}
