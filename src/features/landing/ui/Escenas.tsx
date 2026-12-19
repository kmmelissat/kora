import { GANANCIA_EJEMPLO, aDolares } from "@/domain";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { urlSitio } from "@/lib/sitio";
import { textos } from "@/lib/textos";
import { Palabras } from "./Palabras";
import { Foto } from "./Telefono";

const t = textos.landing;
const e = t.escenas;
const p = t.portada;
const ej = t.ejemplos;

// Cada escena tiene dos caras con el mismo HTML. En escritorio y con movimiento (`motion-safe:lg:`) es un escenario de pantalla completa,
// con las piezas posicionadas en vw y animadas con el scroll (movimientoEscenas.ts). En celular, o con "menos movimiento", las piezas fluyen una debajo
// de otra y la página queda quieta y completa.
const COLUMNA = "px-[clamp(20px,5vw,64px)]";
const etiqueta = "m-0 mb-4 text-[14px] font-bold uppercase tracking-[0.16em]";
const mascara = "inline-block overflow-hidden pb-[0.14em] align-bottom [margin-bottom:-0.14em]";
const boton =
  "mt-8 inline-flex h-[48px] items-center justify-center rounded-full bg-violeta-9 px-6 text-[15px] font-bold text-white no-underline shadow-[0_12px_28px_-12px_rgb(91_61_245/0.9)] transition-colors hover:bg-violeta-10 motion-safe:lg:mt-[3.5vh] motion-safe:lg:h-[clamp(56px,4.2vw,72px)] motion-safe:lg:px-[2.4vw] motion-safe:lg:text-[clamp(16px,1.3vw,22px)]";

// Dónde cae cada mensaje cuando el chat se desborda (en vw y vh del escenario)
const POSICIONES = [
  { left: "6vw", top: "14vh" },
  { left: "34vw", top: "22vh" },
  { left: "60vw", top: "12vh" },
  { left: "12vw", top: "46vh" },
  { left: "52vw", top: "50vh" },
  { left: "24vw", top: "70vh" },
  { left: "66vw", top: "74vh" },
];

// Las fotos que salen del enlace: de qué producto, dónde caen (vw y vh) y cuánto se inclinan
const STICKERS = [
  { foto: "bolso-de-cuero", left: "3vw", top: "38vh", giro: -8 },
  { foto: "blusa-de-lino", left: "16vw", top: "57vh", giro: 5 },
  { foto: "taza-floral", left: "4vw", top: "68vh", giro: -4 },
  { foto: "zapatillas-blancas", left: "84vw", top: "36vh", giro: 8 },
  { foto: "lip-gloss", left: "74vw", top: "56vh", giro: -5 },
  { foto: "set-de-brochas", left: "85vw", top: "68vh", giro: 4 },
  { foto: "chaqueta-negra", left: "30vw", top: "75vh", giro: 5 },
  { foto: "aretes-plateados", left: "44vw", top: "80vh", giro: -6 },
  { foto: "vela-de-soya", left: "58vw", top: "75vh", giro: 6 },
];

/** Una palabra del titular dentro de su máscara (para que suba desde abajo sin verse antes). */
function Marcada({ children }: { children: string }) {
  return (
    <span className={mascara}>
      <span className="wd inline-block will-change-transform">
        <mark className="whitespace-nowrap rounded-[0.16em] bg-lima-9 px-[0.12em] text-noche-1">{children}</mark>
      </span>
    </span>
  );
}

/**
 * El hero y el problema: el titular llena la pantalla; al bajar, el chat se desborda de mensajes, todo viaja hacia un punto y un
 * círculo lima se abre con la pregunta que el chat no contesta: ¿cuánto ganaste?
 */
function EscenaPedidos() {
  return (
    <section id="inicio" data-escena="pedidos" className="relative z-10 overflow-hidden bg-tinta-2 text-noche-1 motion-safe:lg:h-svh">
      <div aria-hidden="true" data-lima className="absolute inset-0 hidden bg-lima-9 [clip-path:circle(0%_at_72%_55%)] motion-safe:lg:block" />

      <div data-t1 className={`relative z-10 ${COLUMNA} pb-12 pt-28 motion-safe:lg:absolute motion-safe:lg:inset-x-[4vw] motion-safe:lg:top-1/2 motion-safe:lg:-translate-y-1/2 motion-safe:lg:p-0`}>
        <p data-entra className={etiqueta}>
          {t.hero.etiqueta}
        </p>
        <h1 className="m-0 font-heading text-[clamp(34px,9.6vw,76px)] font-normal leading-[1.04] tracking-[-0.025em] [word-spacing:0.08em] motion-safe:lg:text-[8.2vw] motion-safe:lg:leading-[0.98]">
          <span className="block motion-safe:lg:whitespace-nowrap">
            <Palabras texto={e.hero.previa} />
            <Marcada>{e.hero.destacado}</Marcada>
          </span>
          <span className="block motion-safe:lg:whitespace-nowrap">
            <Palabras texto={e.hero.linea2} />
          </span>
          <span className="block motion-safe:lg:whitespace-nowrap">
            <Palabras texto={e.hero.linea3} />
          </span>
        </h1>
        <p data-entra className="m-0 mt-5 max-w-[22em] text-[clamp(18px,4.6vw,26px)] leading-snug motion-safe:lg:mt-[3vh] motion-safe:lg:max-w-none motion-safe:lg:text-[clamp(20px,2vw,34px)]">
          {e.hero.apoyo}
        </p>
        <a data-entra data-cta="hero_lista" href="#lista" className={boton}>
          {e.boton}
        </a>
      </div>

      <div aria-hidden="true" className={`relative z-10 flex flex-col gap-3 ${COLUMNA} pb-12 motion-safe:lg:static motion-safe:lg:block motion-safe:lg:p-0`}>
        {p.mensajes.map((m, i) => (
          <div
            key={m.hora + m.texto}
            data-burbuja
            style={POSICIONES[i]}
            className={`max-w-[18em] rounded-2xl px-4 py-2.5 text-[16px] leading-snug shadow-[0_16px_30px_-14px_rgb(14_31_43/0.55)] motion-safe:lg:absolute motion-safe:lg:z-[8] motion-safe:lg:text-[clamp(16px,1.75vw,28px)] motion-safe:lg:opacity-0 ${
              m.lado === "yo" ? "self-end rounded-tr-[4px] bg-whatsapp-burbuja" : "self-start rounded-tl-[4px] bg-white"
            }`}
          >
            {m.texto}
            <span className="ml-2 text-[0.62em] opacity-60">{m.hora}</span>
          </div>
        ))}
      </div>

      <div className={`relative z-10 mx-[clamp(20px,5vw,64px)] mb-16 rounded-[28px] bg-lima-9 p-6 motion-safe:lg:static motion-safe:lg:m-0 motion-safe:lg:rounded-none motion-safe:lg:bg-transparent motion-safe:lg:p-0`}>
        <h2 data-t2 className="m-0 font-heading text-[clamp(38px,11vw,64px)] font-normal leading-none tracking-[-0.025em] motion-safe:lg:invisible motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-1/2 motion-safe:lg:z-[7] motion-safe:lg:-translate-y-1/2 motion-safe:lg:text-[7vw]">
          <span className="block">
            <Palabras texto={p.orden.antes} />
          </span>
          <span className="block">
            <Palabras texto={p.orden.previa} />
            <span className={mascara}>
              <span className="wd inline-block will-change-transform">
                <mark className="rounded-[0.16em] bg-noche-1 px-[0.12em] text-lima-9">{p.orden.destacado}</mark>
              </span>
            </span>
          </span>
        </h2>
        <div
          data-ticket
          className="mt-6 w-full max-w-[360px] rounded-[1.4em] bg-white p-[1.4em] text-[15px] text-noche-1 shadow-[0_40px_60px_-30px_rgb(14_31_43/0.5)] motion-safe:lg:absolute motion-safe:lg:right-[4vw] motion-safe:lg:top-1/2 motion-safe:lg:z-[9] motion-safe:lg:-mt-[11vw] motion-safe:lg:w-[25vw] motion-safe:lg:max-w-none motion-safe:lg:text-[1.4vw] motion-safe:lg:opacity-0"
        >
          <p className="m-0 font-heading text-[1.5em] leading-tight">{p.notas.titulo}</p>
          {p.notas.lineas.map((l) => (
            <p key={l} data-fila className="m-0 mt-[0.9em] border-t-2 border-dashed border-linea pt-[0.9em] font-bold">
              {l}
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}

/** El enlace: se escribe solo y, de él, estalla la tienda entera. */
function EscenaEnlace() {
  const dominio = urlSitio.replace(/^https?:\/\//, "");
  return (
    <section id="como" data-escena="enlace" className="relative z-10 overflow-hidden bg-noche-2 text-white motion-safe:lg:h-svh">
      <div aria-hidden="true" data-fondo className="absolute inset-0 bg-noche-1" />
      <div className={`relative z-10 flex flex-col ${COLUMNA} py-20 motion-safe:lg:static motion-safe:lg:block motion-safe:lg:p-0`}>
        <p className={`${etiqueta} text-lima-9 motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[5vh] motion-safe:lg:z-[6] motion-safe:lg:m-0`}>{p.enlace.etiqueta}</p>
        <h2 className="m-0 font-heading text-[clamp(40px,11vw,72px)] font-normal leading-[1.02] tracking-[-0.02em] motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[9vh] motion-safe:lg:z-[6] motion-safe:lg:text-[7.4vw]">
          <span className="block">
            <span className={mascara}>
              <span className="wd inline-block will-change-transform">{p.enlace.titulo}</span>
            </span>
          </span>
          <span className="block">
            <Marcada>{p.enlace.destacado}</Marcada>
          </span>
        </h2>
        <p data-frase className="m-0 mt-6 max-w-[26em] text-[clamp(17px,4.4vw,22px)] leading-snug text-white/90 motion-safe:lg:absolute motion-safe:lg:right-[4vw] motion-safe:lg:top-[10vh] motion-safe:lg:z-[6] motion-safe:lg:mt-0 motion-safe:lg:max-w-[28vw] motion-safe:lg:text-[1.55vw]">
          {p.enlace.frase}
        </p>
        <div
          data-url
          className="mt-10 flex w-fit max-w-full items-center self-center whitespace-nowrap rounded-full bg-white px-6 py-4 text-[clamp(15px,4.4vw,26px)] font-bold text-noche-1 shadow-[0_0_0_6px_rgb(200_241_105/0.28),0_30px_60px_-20px_rgb(0_0_0/0.8)] motion-safe:lg:absolute motion-safe:lg:left-1/2 motion-safe:lg:top-[54%] motion-safe:lg:z-[12] motion-safe:lg:mt-0 motion-safe:lg:px-[3vw] motion-safe:lg:py-[1.4vw] motion-safe:lg:text-[3.1vw]"
        >
          {dominio}
          {p.enlace.ruta}
          <span data-tipeo className="text-violeta-9">
            {p.enlace.ejemplo}
          </span>
          <span aria-hidden="true" className="ml-[0.08em] inline-block h-[0.95em] w-[0.18em] animate-pulse bg-violeta-9 align-[-0.12em]" />
        </div>
        <div aria-hidden="true" className="mt-10 grid grid-cols-3 gap-3 motion-safe:lg:contents">
          {STICKERS.map((s) => (
            <div
              key={s.foto}
              data-foto
              style={{ left: s.left, top: s.top, transform: `rotate(${s.giro}deg)` }}
              className="relative aspect-[5/6] overflow-hidden rounded-[14px] border-[5px] border-white shadow-[0_20px_30px_-14px_rgb(0_0_0/0.8)] motion-safe:lg:absolute motion-safe:lg:z-[8] motion-safe:lg:aspect-auto motion-safe:lg:h-[15vw] motion-safe:lg:w-[12.5vw] motion-safe:lg:rounded-[1.4vw] motion-safe:lg:border-[0.55vw]"
            >
              <Foto slug={s.foto} tamanos="(min-width: 1024px) 14vw, 30vw" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}


type PedidoEjemplo = (typeof ej.pedidos)[number];

/** Un pedido del tablero: código y cliente, producto y precio. */
function TarjetaPedido({ x, className = "" }: { x: PedidoEjemplo; className?: string }) {
  return (
    <div className={`rounded-[1em] bg-white p-[0.9em] text-noche-1 shadow-[0_14px_24px_-14px_rgb(0_0_0/0.6)] ${className}`}>
      <p className="m-0 text-[0.8em] font-bold">
        {x.codigo} · {x.cliente}
      </p>
      <p className="m-0 mt-[0.3em] font-bold">{x.producto}</p>
      <p className="m-0 mt-[0.2em] opacity-70">{formatearDolares(x.precio)}</p>
    </div>
  );
}

// Hacia dónde sale cada chispa cuando un pedido se entrega (como fracción de la distancia)
const CHISPAS = [
  [1, 0],
  [0.7, 0.7],
  [0, 1],
  [-0.7, 0.7],
  [-1, 0],
  [-0.7, -0.7],
  [0, -1],
  [0.7, -0.7],
];

/** El tablero: un pedido viaja de columna en columna, de Pendiente a Entregado, y al llegar estalla. */
function EscenaTablero() {
  const { pasos } = ej.pedidoDetalle;
  const viajero = ej.pedidos.find((x) => x.codigo === "#11") ?? ej.pedidos[0];
  const fijos = ej.pedidos.filter((x) => x !== viajero);
  return (
    <section id="pedidos" data-escena="tablero" className="relative z-10 overflow-hidden bg-noche-2 text-white motion-safe:lg:h-svh">
      <div aria-hidden="true" data-fondo className="absolute inset-0 bg-violeta-11" />
      <div className={`relative z-10 flex flex-col ${COLUMNA} py-20 motion-safe:lg:static motion-safe:lg:block motion-safe:lg:p-0`}>
        <p className={`${etiqueta} text-lima-9 motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[5vh] motion-safe:lg:m-0`}>{p.tablero.etiqueta}</p>
        <h2 className="m-0 max-w-[12em] font-heading text-[clamp(40px,11vw,72px)] font-normal leading-[1.02] tracking-[-0.02em] motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[9vh] motion-safe:lg:max-w-[11.5em] motion-safe:lg:text-[5.6vw]">
          <Palabras texto={p.tablero.titulo} />
        </h2>
        <p data-frase className="m-0 mt-6 max-w-[26em] text-[clamp(17px,4.4vw,22px)] leading-snug text-white/90 motion-safe:lg:absolute motion-safe:lg:right-[4vw] motion-safe:lg:top-[9vh] motion-safe:lg:mt-0 motion-safe:lg:max-w-[27vw] motion-safe:lg:text-[1.4vw]">
          {p.tablero.frase}
        </p>
        <div
          data-carriles
          className="mt-10 flex flex-col gap-4 text-[15px] motion-safe:lg:absolute motion-safe:lg:inset-x-[4vw] motion-safe:lg:bottom-[6vh] motion-safe:lg:top-[34vh] motion-safe:lg:mt-0 motion-safe:lg:grid motion-safe:lg:grid-cols-5 motion-safe:lg:gap-[1.2vw] motion-safe:lg:text-[1.2vw]"
        >
          {pasos.map((paso, i) => (
            <div key={paso} data-carril className="rounded-[1.2em] bg-white/10 p-[0.9em]">
              <p className="m-0 text-[0.8em] font-bold uppercase tracking-[0.14em] text-white/80">{paso}</p>
              <div data-hueco aria-hidden="true" className="mt-[0.8em] hidden h-[8.7em] rounded-[1em] border-2 border-dashed border-white/25 motion-safe:lg:block" />
              {i === 0 && <TarjetaPedido x={viajero} className="mt-[0.8em] ring-[3px] ring-lima-9 motion-safe:lg:hidden" />}
              {fijos
                .filter((x) => x.estado === paso.toLowerCase())
                .map((x) => (
                  <div key={x.codigo} data-tarjeta className="mt-[0.8em]">
                    <TarjetaPedido x={x} />
                  </div>
                ))}
            </div>
          ))}
          <div data-viajero aria-hidden="true" className="absolute left-0 top-0 z-[9] hidden motion-safe:lg:block">
            <TarjetaPedido x={viajero} className="ring-[3px] ring-lima-9" />
            <div className="relative mt-[0.6em] h-[1.8em]">
              {pasos.map((paso) => (
                <span key={paso} data-estado className="absolute left-0 top-0 rounded-full bg-lima-9 px-[0.9em] py-[0.25em] text-[0.8em] font-bold text-noche-1">
                  {paso}
                </span>
              ))}
            </div>
            {CHISPAS.map(([cx, cy]) => (
              <span key={`${cx}${cy}`} data-chispa data-dx={cx} data-dy={cy} className="absolute left-1/2 top-1/3 size-[0.9em] rounded-full bg-lima-9 opacity-0" />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** La ganancia: un número gigante que sube con el scroll y, al lado, la cuenta que lo explica. */
function EscenaGanancia() {
  const g = GANANCIA_EJEMPLO;
  const filas = [
    { nombre: p.ganancia.ventas, valor: formatearDolares(g.ventas) },
    { nombre: p.ganancia.costos, valor: `−${formatearDolares(g.costosYGastos)}` },
  ];
  return (
    <section id="ganancia" data-escena="ganancia" className="relative z-10 overflow-hidden bg-noche-2 text-noche-1 motion-safe:lg:h-svh">
      <div aria-hidden="true" data-fondo className="absolute inset-0 bg-lima-9" />
      <div className={`relative z-10 flex flex-col ${COLUMNA} py-20 motion-safe:lg:static motion-safe:lg:block motion-safe:lg:p-0`}>
        <p className={`${etiqueta} motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[6vh] motion-safe:lg:m-0`}>{p.ganancia.etiqueta}</p>
        <h2 className="m-0 font-heading text-[clamp(40px,11vw,72px)] font-normal leading-[1.02] tracking-[-0.02em] motion-safe:lg:absolute motion-safe:lg:left-[4vw] motion-safe:lg:top-[11vh] motion-safe:lg:max-w-[11em] motion-safe:lg:text-[5.6vw]">
          <Palabras texto={p.ganancia.titulo} />
        </h2>
        <p data-frase className="m-0 mt-5 max-w-[26em] text-[clamp(17px,4.4vw,22px)] font-medium leading-snug motion-safe:lg:absolute motion-safe:lg:right-[5vw] motion-safe:lg:top-[12vh] motion-safe:lg:mt-0 motion-safe:lg:max-w-[24vw] motion-safe:lg:text-[1.5vw]">
          {p.ganancia.frase}
        </p>
        <p
          data-numero
          data-cuenta={g.ganancia}
          className="m-0 mt-8 font-heading text-[clamp(110px,38vw,220px)] font-normal leading-[0.9] tracking-[-0.04em] motion-safe:lg:absolute motion-safe:lg:bottom-[2vh] motion-safe:lg:left-[3vw] motion-safe:lg:mt-0 motion-safe:lg:whitespace-nowrap motion-safe:lg:text-[23vw]"
        >
          {formatearDolaresSueltos(aDolares(g.ganancia))}
        </p>
        <dl className="m-0 mt-8 text-[16px] font-bold motion-safe:lg:absolute motion-safe:lg:bottom-[9vh] motion-safe:lg:right-[5vw] motion-safe:lg:mt-0 motion-safe:lg:w-[26vw] motion-safe:lg:text-[1.8vw]">
          {filas.map((f) => (
            <div key={f.nombre} data-fila className="flex justify-between border-b-2 border-noche-1 py-[0.7em]">
              <dt>{f.nombre}</dt>
              <dd className="m-0">{f.valor}</dd>
            </div>
          ))}
          <div data-fila className="flex justify-between pt-[0.9em] font-heading text-[1.35em] font-normal">
            <dt>{p.ganancia.ganancia}</dt>
            <dd className="m-0">{formatearDolares(g.ganancia)}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

/** La portada de arriba: el problema, tu tienda con enlace, tus pedidos y tus cuentas, cada uno una escena que se transforma al bajar (movimientoEscenas.ts). */
export function Escenas() {
  return (
    <>
      <EscenaPedidos />
      <EscenaEnlace />
      <EscenaTablero />
      <EscenaGanancia />
    </>
  );
}
