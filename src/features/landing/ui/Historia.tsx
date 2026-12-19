import type { ReactNode } from "react";
import { textos } from "@/lib/textos";
import { PantallaGanancia, PantallaPedidos, PantallaProducto } from "./PantallasCuentas";
import { PantallaChat, PantallaTienda, Telefono } from "./Telefono";

const t = textos.landing;
const e = t.escenas;
const hi = t.historia;

const boton =
  "inline-flex h-12 items-center justify-center rounded-full bg-violeta-9 px-6 text-[15px] font-bold text-white no-underline shadow-[0_12px_28px_-12px_rgb(91_61_245/0.9)] transition-colors hover:bg-violeta-10";
const etiqueta = "m-0 mb-4 text-[12px] font-semibold uppercase tracking-[0.14em] opacity-70";
const h2 = "m-0 max-w-[14em] text-balance font-heading text-[clamp(32px,3.9vw,58px)] font-normal leading-[1.04] tracking-[-0.02em]";
const apoyo = "m-0 mt-5 max-w-[30em] text-[clamp(16px,1.25vw,19px)] leading-relaxed opacity-80";

type Capitulo = { id: string; fondo: string; texto: string; pantalla: ReactNode; contenido: ReactNode };

const CAPITULOS: Capitulo[] = [
  {
    id: "inicio",
    fondo: "bg-tinta-2",
    texto: "text-noche-1",
    pantalla: <PantallaTienda />,
    contenido: (
      <>
        <p data-rev className={etiqueta}>
          {t.hero.etiqueta}
        </p>
        <h1 data-rev className="m-0 font-heading text-[clamp(38px,4.3vw,66px)] font-normal leading-[1.08] tracking-[-0.025em]">
          {e.hero.linea1}
          <br />
          {e.hero.previa}
          <mark className="whitespace-nowrap rounded-[0.18em] bg-lima-9 px-[0.14em] text-noche-1">{e.hero.destacado}</mark>
        </h1>
        <p data-rev className={apoyo}>
          {e.hero.apoyo}
        </p>
        <div data-rev className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#lista" className={boton}>
            {e.boton}
          </a>
          <span className="text-[13px] opacity-65">{e.gananciaNota}</span>
        </div>
      </>
    ),
  },
  {
    id: "problema",
    fondo: "bg-noche-1",
    texto: "text-white",
    pantalla: <PantallaChat />,
    contenido: (
      <>
        <p data-rev className={etiqueta}>
          {hi.problema.etiqueta}
        </p>
        <h2 data-rev className={h2}>
          {hi.problema.titulo}
        </h2>
        <ol className="m-0 mt-8 flex list-none flex-col gap-5 p-0">
          {hi.problema.momentos.map((m) => (
            <li key={m.hora} data-rev className="flex items-baseline gap-5 border-t border-white/15 pt-4">
              <span className="w-14 shrink-0 font-heading text-[22px] text-lima-9">{m.hora}</span>
              <span className="max-w-[24em] text-[clamp(16px,1.25vw,19px)] leading-relaxed text-white/85">{m.texto}</span>
            </li>
          ))}
        </ol>
      </>
    ),
  },
  {
    id: "como",
    fondo: "bg-turquesa-3",
    texto: "text-noche-1",
    pantalla: <PantallaProducto />,
    contenido: (
      <>
        <p data-rev className={etiqueta}>
          {hi.paso1.etiqueta}
        </p>
        <h2 data-rev className={h2}>
          {e.productos}
        </h2>
        <p data-rev className={apoyo}>
          {hi.paso1.apoyo}
        </p>
      </>
    ),
  },
  {
    id: "pedidos",
    fondo: "bg-violeta-11",
    texto: "text-white",
    pantalla: <PantallaPedidos />,
    contenido: (
      <>
        <p data-rev className={etiqueta}>
          {hi.paso2.etiqueta}
        </p>
        <h2 data-rev className={h2}>
          {e.pedidos}
        </h2>
        <p data-rev className={apoyo}>
          {hi.paso2.apoyo}
        </p>
      </>
    ),
  },
  {
    id: "ganancia",
    fondo: "bg-lima-9",
    texto: "text-noche-1",
    pantalla: <PantallaGanancia />,
    contenido: (
      <>
        <p data-rev className={etiqueta}>
          {hi.paso3.etiqueta}
        </p>
        <h2 data-rev className={h2}>
          {e.ganancia}
        </h2>
        <p data-rev className={apoyo}>
          {hi.paso3.apoyo}
        </p>
        <div data-rev className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3">
          <a href="#lista" className={boton}>
            {e.boton}
          </a>
          <span className="text-[13px] opacity-70">{e.gananciaNota}</span>
        </div>
      </>
    ),
  },
];

/** Un aviso que sale al costado del teléfono (solo escritorio). */
function Aviso({ k, className, children }: { k: number; className: string; children: ReactNode }) {
  return (
    <div data-sat={k} className={`${k > 0 ? "opacity-0 " : ""}absolute z-40 rounded-[16px] px-4 py-3 text-noche-1 shadow-[0_24px_40px_-18px_rgb(14_31_43/0.5),0_0_0_1px_rgb(14_31_43/0.06)] ${className}`}>
      {children}
    </div>
  );
}

/**
 * La historia de arriba: un teléfono que se queda fijo mientras el color de fondo y la pantalla cambian con cada capítulo
 * (el problema, tres pasos y la ganancia). Es HTML puro; el movimiento lo pone Movimiento.tsx con los `data-*`.
 * En celular, o con "menos movimiento", cada capítulo trae su propio fondo y su propio teléfono.
 */
export function Historia() {
  return (
    <div data-historia className="relative">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 hidden motion-safe:lg:block">
        <div className="sticky top-0 h-svh overflow-hidden">
        {CAPITULOS.map((c, i) => (
          <div key={c.id} data-fondo={i} className={`absolute inset-0 ${c.fondo} ${i > 0 ? "[clip-path:circle(0%_at_78%_50%)]" : ""}`} />
        ))}
        <div className="absolute right-[max(4vw,calc((100vw-1240px)/2))] top-1/2 -translate-y-1/2">
          <div data-telefono>
            <Telefono>
              {CAPITULOS.map((c, i) => (
                <div key={c.id} data-pantalla={i} className={`absolute inset-0 ${i > 0 ? "[clip-path:inset(100%_0_0_0)]" : ""}`}>
                  {c.pantalla}
                </div>
              ))}
            </Telefono>
          </div>
          <p className="absolute -bottom-12 left-1/2 m-0 -translate-x-1/2 whitespace-nowrap rounded-full bg-white/70 px-3 py-1 text-[12px] text-noche-1">{e.nota}</p>
          <Aviso k={0} className="-left-32 top-28 w-[210px] bg-white">
            <p className="m-0 text-[10.5px] font-semibold uppercase tracking-wider text-turquesa-11">{hi.pantallas.nuevoPedido}</p>
            <p className="m-0 mt-1 text-[13px] font-bold">Ana M. · Chaqueta negra M</p>
            <p className="m-0 mt-0.5 text-[12px] text-tinta-11">
              $25.00 · <span className="font-semibold text-turquesa-11">{hi.pantallas.pagado}</span>
            </p>
          </Aviso>
          <Aviso k={1} className="-left-24 bottom-28 w-[190px] bg-lima-9">
            <p className="m-0 text-[13px] font-bold">12 sin leer</p>
            <p className="m-0 mt-0.5 text-[12px]">«¿Quién apartó el bolso?»</p>
          </Aviso>
        </div>
        </div>
      </div>

      {CAPITULOS.map((c, i) => (
        <section
          key={c.id}
          id={c.id}
          data-cap={i}
          className={`relative z-10 flex min-h-svh items-center px-[clamp(20px,5vw,64px)] pb-20 pt-28 motion-safe:lg:bg-transparent ${c.fondo} ${c.texto}`}
        >
          <div className="mx-auto flex w-full max-w-[1240px] flex-col lg:flex-row lg:items-center">
            <div className="max-w-[34rem] lg:w-[58%] lg:max-w-none lg:pr-12">{c.contenido}</div>
            <div className="mt-12 flex justify-center motion-safe:lg:hidden">
              <div className="flex flex-col items-center gap-3">
                <Telefono>{c.pantalla}</Telefono>
                <p className="m-0 text-[12px] opacity-60">{e.nota}</p>
              </div>
            </div>
          </div>
        </section>
      ))}
    </div>
  );
}
