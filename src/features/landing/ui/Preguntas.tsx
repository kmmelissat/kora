import Link from "next/link";
import { textos } from "@/lib/textos";
import { Palabras } from "./Palabras";

const t = textos.landing.preguntas;

/** Las preguntas frecuentes. Cada una es un <details>: va con teclado y con lector de pantalla, y no necesita JavaScript. */
export function Preguntas() {
  return (
    <section id="preguntas" data-entrada="domo" className="relative z-20 -mt-[90px] rounded-tl-[50%_90px] rounded-tr-[50%_90px] bg-tinta-2 pb-[clamp(72px,10vw,144px)] pt-[calc(clamp(72px,10vw,144px)+90px)] text-noche-1">
      <div className="mx-auto grid w-full max-w-[1240px] gap-12 px-[clamp(20px,5vw,64px)] lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <h2 data-palabras="giro" className="m-0 text-balance font-heading text-[clamp(32px,3.9vw,58px)] font-normal leading-[1.04] tracking-[-0.02em]">
            <Palabras texto={t.titulo} />
          </h2>
          <Link data-rev href="/privacidad" className="mt-6 inline-block text-[14px] font-semibold underline underline-offset-4">
            {t.verPrivacidad}
          </Link>
        </div>
        <div className="flex flex-col border-b border-noche-1/15">
          {t.items.map((item, i) => (
            <details key={item.pregunta} data-rev className="faq group border-t border-noche-1/15">
              <summary className="flex min-h-[72px] cursor-pointer list-none items-center justify-between gap-6 py-5 font-heading text-[clamp(20px,2vw,28px)] leading-tight [&::-webkit-details-marker]:hidden">
                <span className="flex items-baseline gap-4 transition-transform duration-300 group-open:translate-x-1.5 group-open:text-violeta-9 group-hover:translate-x-1.5">
                  <span aria-hidden="true" className="w-6 shrink-0 text-[14px] text-tinta-10">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.pregunta}
                </span>
                <span aria-hidden="true" className="relative size-8 shrink-0 rounded-full border border-noche-1/25 transition-colors group-open:border-violeta-9 group-open:bg-violeta-9">
                  <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 bg-noche-1 group-open:bg-white" />
                  <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-y-1/2 bg-noche-1 transition-transform duration-200 group-open:scale-y-0" />
                </span>
              </summary>
              <p className="m-0 max-w-[36em] pb-7 pl-10 text-[clamp(15px,1.2vw,18px)] leading-relaxed text-tinta-11">{item.respuesta}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
