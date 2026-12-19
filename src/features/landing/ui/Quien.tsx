import Image from "next/image";
import { textos } from "@/lib/textos";
import { IcoCheck } from "./Iconos";
import { Palabras } from "./Palabras";

const hi = textos.landing.historia;

// Como las escenas de arriba (Escenas.tsx): en escritorio y con movimiento (`motion-safe:lg:`) es un escenario de pantalla completa atado
// al scroll (movimientoEscenas.ts); en celular, o con "menos movimiento", las piezas fluyen una debajo de otra.
const COLUMNA = "px-[clamp(20px,5vw,64px)]";
const etiqueta = "m-0 mb-4 text-[14px] font-bold uppercase tracking-[0.16em]";

/** Quién la hace y por qué es beta: sin testimonios ni cifras inventadas. Las palabras se encienden con el scroll y entra el panel de cómo va hoy. */
export function Quien() {
  const q = hi.quien;
  return (
    <section data-escena="quien" className="relative z-10 overflow-hidden bg-noche-2 text-white motion-safe:lg:h-svh">
      <div aria-hidden="true" data-fondo className="absolute inset-0 bg-violeta-11" />
      <div className={`relative z-10 flex flex-col gap-10 ${COLUMNA} py-20 motion-safe:lg:static motion-safe:lg:block motion-safe:lg:p-0`}>
        <div className="motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[12vh] motion-safe:lg:w-[54vw]">
          <p className={`${etiqueta} text-lima-9`}>{q.etiqueta}</p>
          <h2 data-resalta className="m-0 text-balance font-heading text-[clamp(38px,10vw,64px)] font-normal leading-[1.02] tracking-[-0.025em] motion-safe:lg:text-[5.6vw]">
            <Palabras texto={q.titulo} />
          </h2>
          <div className="mt-8 flex max-w-[34em] flex-col gap-4 motion-safe:lg:mt-[4vh] motion-safe:lg:max-w-none">
            {q.parrafos.map((p) => (
              <p key={p} data-resalta className="m-0 text-[clamp(16px,4.2vw,20px)] leading-relaxed text-white/90 motion-safe:lg:text-[clamp(18px,1.7vw,28px)] motion-safe:lg:leading-snug">
                <Palabras texto={p} />
              </p>
            ))}
          </div>
        </div>
        <div className="relative motion-safe:lg:absolute motion-safe:lg:inset-y-0 motion-safe:lg:right-[5vw] motion-safe:lg:flex motion-safe:lg:w-[31vw] motion-safe:lg:items-center">
          <div aria-hidden="true" data-sello className="absolute -right-3 -top-12 z-10 size-[124px] sm:-right-8 motion-safe:lg:-top-[3vh] motion-safe:lg:right-[-2vw] motion-safe:lg:size-[9vw]">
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
            <Image src="/kora/icono-192.png" alt="" width={40} height={40} className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-[11px] motion-safe:lg:size-[3vw]" />
          </div>
          <div data-panel className="w-full rounded-[24px] bg-white p-6 text-noche-1 shadow-[0_40px_70px_-30px_rgb(0_0_0/0.7)] sm:p-8 motion-safe:lg:p-[2vw]">
            <p className="m-0 font-heading text-[22px] motion-safe:lg:text-[1.9vw]">{q.panel.titulo}</p>
            <ul className="m-0 mt-5 flex list-none flex-col p-0 motion-safe:lg:mt-[1.2vw]">
              {q.panel.filas.map((f) => (
                <li key={f} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium motion-safe:lg:py-[0.9vw] motion-safe:lg:text-[1.15vw]">
                  {f}
                  <span data-pop className="inline-flex items-center gap-1 rounded-full bg-turquesa-3 px-3 py-1 text-[14px] font-bold text-turquesa-12 motion-safe:lg:text-[0.95vw]">
                    <IcoCheck tamano={12} />
                    {q.panel.listo}
                  </span>
                </li>
              ))}
              {q.panel.filasPronto.map((f) => (
                <li key={f} className="flex items-center justify-between gap-4 border-t border-tinta-3 py-3.5 text-[15px] font-medium text-tinta-11 motion-safe:lg:py-[0.9vw] motion-safe:lg:text-[1.15vw]">
                  {f}
                  <span data-pop className="rounded-full bg-lima-4 px-3 py-1 text-[14px] font-bold text-lima-12 motion-safe:lg:text-[0.95vw]">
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
