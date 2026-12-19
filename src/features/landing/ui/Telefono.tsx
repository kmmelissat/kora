import Image from "next/image";
import type { ReactNode } from "react";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { Bateria, IcoAtras, IcoBuscar, IcoCheck, IcoCorazon, IcoGestion, IcoInicio, IcoMic, IcoMas, IcoPedidos, IcoProductos, IcoWhatsApp, Senal, Wifi } from "./Iconos";

const ej = textos.landing.ejemplos;
const h = textos.landing.historia.pantallas;

const TITANIO = "bg-[linear-gradient(150deg,#e3e7ea_0%,#9aa2a8_28%,#d4d9dc_52%,#7b838a_78%,#c5cacd_100%)]";
const BOTON_LATERAL = `absolute w-[3px] rounded-[2px] ${TITANIO} shadow-[0_0_0_0.5px_rgb(0_0_0/0.25)]`;

/**
 * Un teléfono de 300×612: marco de titanio con botones, bisel negro, isla dinámica con su lente y un brillo de vidrio que
 * sigue al puntero (`--gx`/`--gy`, los pone Movimiento). La pantalla va adentro; el contenido son réplicas de lo que Kora ya hace.
 */
export function Telefono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`relative h-[612px] w-[300px] shrink-0 ${className}`}>
      <span aria-hidden="true" className={`${BOTON_LATERAL} -left-[2.5px] top-[96px] h-[26px]`} />
      <span aria-hidden="true" className={`${BOTON_LATERAL} -left-[2.5px] top-[142px] h-[46px]`} />
      <span aria-hidden="true" className={`${BOTON_LATERAL} -left-[2.5px] top-[198px] h-[46px]`} />
      <span aria-hidden="true" className={`${BOTON_LATERAL} -right-[2.5px] top-[160px] h-[72px]`} />
      <div className={`size-full rounded-[54px] p-[2.5px] shadow-[0_60px_90px_-34px_rgb(14_31_43/0.6),0_28px_44px_-24px_rgb(14_31_43/0.4)] ${TITANIO}`}>
        <div className="size-full rounded-[51.5px] bg-black p-[8px] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.08)]">
          <div className="relative size-full overflow-hidden rounded-[43px] bg-white text-noche-1">
            {children}
            <Isla />
            <span aria-hidden="true" className="absolute bottom-[7px] left-1/2 z-40 h-[4.5px] w-[104px] -translate-x-1/2 rounded-full bg-noche-1/85" />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 z-50 [background:radial-gradient(circle_at_var(--gx,28%)_var(--gy,6%),rgb(255_255_255/0.28),transparent_42%),linear-gradient(115deg,transparent_38%,rgb(255_255_255/0.09)_48%,transparent_58%)]"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

/** La isla dinámica: cápsula negra con la lente de la cámara. */
function Isla() {
  return (
    <span aria-hidden="true" className="absolute left-1/2 top-[9px] z-40 flex h-[25px] w-[88px] -translate-x-1/2 items-center justify-end rounded-full bg-black pr-[9px]">
      <span className="size-[9px] rounded-full bg-[radial-gradient(circle_at_35%_35%,#3d4a7a_0%,#141a33_45%,#05060d_100%)] shadow-[0_0_0_1.5px_rgb(255_255_255/0.05)]" />
    </span>
  );
}

/** La hora, la señal, el wifi y la batería de arriba. */
export function BarraEstado({ oscura = false }: { oscura?: boolean }) {
  return (
    <div aria-hidden="true" className={`relative z-20 flex h-[46px] items-end justify-between px-[26px] pb-[5px] text-[13px] font-semibold tracking-tight ${oscura ? "text-white" : "text-noche-1"}`}>
      <span>9:41</span>
      <span className="flex items-center gap-[5px]">
        <Senal />
        <Wifi />
        <Bateria />
      </span>
    </div>
  );
}

/** La barra de abajo de la app: cuatro pestañas, una activa. Deja el espacio del indicador de inicio. */
export function PestanasApp({ activa }: { activa: 0 | 1 | 2 | 3 }) {
  const iconos = [IcoInicio, IcoProductos, IcoPedidos, IcoGestion];
  return (
    <nav aria-hidden="true" className="relative z-20 mt-auto flex border-t border-tinta-3 bg-white/95 px-2 pb-[18px] pt-2">
      {h.tabs.map((nombre, i) => {
        const Ico = iconos[i];
        const on = i === activa;
        return (
          <span key={nombre} className={`flex flex-1 flex-col items-center gap-0.5 text-[9.5px] font-semibold ${on ? "text-violeta-9" : "text-tinta-9"}`}>
            <span className={`grid h-[26px] w-11 place-items-center rounded-full ${on ? "bg-violeta-3" : ""}`}>
              <Ico tamano={18} />
            </span>
            {nombre}
          </span>
        );
      })}
    </nav>
  );
}

/** El toque de un dedo: un círculo que se achica sobre lo que se toca (lo anima Movimiento con `data-toque`). */
export function Toque() {
  return <span aria-hidden="true" data-toque className="pointer-events-none invisible absolute left-1/2 top-1/2 z-[45] size-11 -translate-x-1/2 -translate-y-1/2 rounded-full bg-noche-1/25 ring-2 ring-white/80 backdrop-blur-[1px]" />;
}

/** Foto de producto (las de public/landing/productos). */
export function Foto({ slug, tamanos = "160px", className = "" }: { slug: string; tamanos?: string; className?: string }) {
  return <Image src={`/landing/productos/${slug}.webp`} alt="" fill sizes={tamanos} className={`object-cover ${className}`} />;
}

export const fotoDe = (nombre: string) => ej.productos.find((p) => p.nombre === nombre)?.foto ?? ej.productos[0].foto;

/** La vitrina de la tienda: lo que ve quien te compra. */
export function PantallaTienda() {
  const lista = [ej.productos[0], ej.productos[3], ej.productos[1], ej.productos[2], ej.productos[5], ej.productos[6]];
  return (
    <div data-tipo="tienda" className="relative flex h-full flex-col bg-white">
      <BarraEstado />
      <div className="flex items-center gap-2.5 px-4 pb-2.5">
        <span className="relative grid size-10 place-items-center rounded-full bg-[linear-gradient(135deg,#7f63ff,#5b3df5)] text-[15px] font-bold text-white ring-2 ring-lima-9 ring-offset-2 ring-offset-white">M</span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="m-0 flex items-center gap-1 text-[14px] font-bold">
            {ej.tienda.nombre}
            <span className="grid size-[13px] place-items-center rounded-full bg-celeste-10 text-white">
              <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M5 12.500l4.500 4.500L19 7.500" />
              </svg>
            </span>
          </p>
          <p className="m-0 text-[11px] text-tinta-10">{h.productos} · 12</p>
        </div>
        <span className="grid size-8 place-items-center rounded-full bg-tinta-2 text-noche-1">
          <IcoBuscar tamano={15} />
        </span>
      </div>
      <div className="flex gap-1.5 px-4 pb-2.5 text-[11px] font-semibold">
        {["Todo", "Ropa", "Accesorios", "Belleza"].map((c, i) => (
          <span key={c} className={`rounded-full px-3 py-1 ${i === 0 ? "bg-noche-1 text-white" : "bg-tinta-2 text-tinta-11"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-x-3 gap-y-3 overflow-hidden px-4">
        {lista.map((p, i) => (
          <div key={p.nombre} data-tarjeta={i}>
            <div className="relative aspect-[1/1.02] overflow-hidden rounded-[16px] bg-tinta-2">
              <Foto slug={p.foto} />
              {p.nombre === "Bolso de cuero" && <Toque />}
              <span className="absolute right-1.5 top-1.5 grid size-6 place-items-center rounded-full bg-white/90 text-noche-1 shadow-sm backdrop-blur-sm">
                <span data-corazon={p.nombre === "Bolso de cuero" ? "" : undefined} className={p.nombre === "Bolso de cuero" ? "text-peligro-9 [&_svg]:fill-current" : ""}>
                  <IcoCorazon tamano={13} />
                </span>
              </span>
              {p.nombre === "Bolso de cuero" && <span className="absolute left-1.5 top-1.5 rounded-full bg-lima-9 px-2 py-0.5 text-[9px] font-bold text-lima-12">{ej.queda(1)}</span>}
            </div>
            <p className="m-0 mt-1.5 truncate text-[12px] font-medium">{p.nombre}</p>
            <div className="flex items-center justify-between">
              <p className="m-0 text-[13px] font-bold">{formatearDolares(p.precio)}</p>
              <span className="rounded-full bg-noche-1 px-2 py-[3px] text-[9.5px] font-bold text-white">{h.comprar}</span>
            </div>
          </div>
        ))}
      </div>
      <span data-velo aria-hidden="true" className="invisible absolute inset-0 z-30 bg-noche-1/45" />
      <div data-hoja aria-hidden="true" className="invisible absolute inset-x-0 bottom-0 z-[35] rounded-t-[26px] bg-white px-4 pb-[26px] pt-2.5 shadow-[0_-20px_40px_-18px_rgb(14_31_43/0.5)]">
        <span className="mx-auto mb-3 block h-1 w-9 rounded-full bg-tinta-4" />
        <div className="flex gap-3">
          <span className="relative size-[68px] shrink-0 overflow-hidden rounded-[14px] bg-tinta-2">
            <Foto slug="bolso-de-cuero" tamanos="80px" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="m-0 text-[14px] font-bold">Bolso de cuero</p>
            <p className="m-0 mt-0.5 text-[16px] font-bold">{formatearDolares(ej.productos[3].precio)}</p>
            <span className="mt-1 inline-block rounded-full bg-lima-9 px-2 py-0.5 text-[9.5px] font-bold text-lima-12">{ej.queda(1)}</span>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between text-[12px]">
          <span className="text-tinta-10">{h.cantidad}</span>
          <span className="flex items-center gap-3 rounded-full bg-tinta-2 px-3 py-1 font-bold">
            <span className="text-tinta-9">−</span>1<span>+</span>
          </span>
        </div>
        <span className="relative mt-3 flex h-11 items-center justify-center rounded-full bg-noche-1 text-[13px] font-bold text-white">
          <span data-comprar-a>{h.comprarAhora}</span>
          <span data-comprar-b aria-hidden="true" className="invisible absolute inset-0 flex items-center justify-center gap-1 rounded-full bg-turquesa-9 text-white">
            <IcoCheck tamano={15} />
            {h.compraHecha}
          </span>
          <Toque />
        </span>
      </div>
      <div className="relative z-20 px-4 pb-[22px] pt-2">
        <span data-pastilla className="flex h-10 items-center justify-center gap-2 rounded-full bg-whatsapp text-[12.5px] font-bold text-white shadow-[0_10px_20px_-8px_rgb(31_168_85/0.7)]">
          <IcoWhatsApp tamano={16} />
          {h.pedirPorWhatsApp}
        </span>
      </div>
    </div>
  );
}

/** Un chat de WhatsApp de cualquier martes. Los mensajes llevan `data-msg` para que lleguen de a uno. */
export function PantallaChat() {
  return (
    <div data-tipo="chat" className="relative flex h-full flex-col bg-whatsapp-fondo">
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.5] [background-image:radial-gradient(rgb(14_31_43/0.07)_1px,transparent_1.5px),radial-gradient(rgb(14_31_43/0.05)_1px,transparent_1.5px)] [background-position:0_0,9px_9px] [background-size:18px_18px]"
      />
      <div className="relative z-10 bg-whatsapp-barra">
        <BarraEstado />
        <div className="flex items-center gap-2 border-b border-tinta-4 px-3 pb-2.5">
          <span className="text-celeste-11">
            <IcoAtras tamano={20} />
          </span>
          <span className="grid size-8 place-items-center rounded-full bg-celeste-4 text-[12px] font-bold text-celeste-12">AM</span>
          <div className="flex-1 leading-tight">
            <p className="m-0 text-[13px] font-bold">Ana M.</p>
            <p className="m-0 text-[10.5px] text-turquesa-11">{h.enLinea}</p>
          </div>
        </div>
      </div>
      <div className="relative z-10 flex flex-1 flex-col justify-end gap-1.5 overflow-hidden px-3 pb-2">
        <p className="m-0 mb-1 self-center rounded-[8px] bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-tinta-10 shadow-sm">{h.hoy}</p>
        {ej.chat.map((m, i) => (
          <div
            key={i}
            data-msg
            className={`max-w-[80%] rounded-[10px] px-2.5 py-1.5 text-[12.5px] leading-snug shadow-[0_1px_0_rgb(14_31_43/0.13)] ${
              m.lado === "yo" ? "self-end rounded-tr-[2px] bg-whatsapp-burbuja text-noche-1" : "self-start rounded-tl-[2px] bg-white text-noche-1"
            }`}
          >
            {m.texto}
            <span className="ml-2 inline-flex items-center gap-0.5 align-bottom text-[9.5px] text-tinta-10">
              {m.hora}
              {m.lado === "yo" && <span className="text-celeste-10">✓✓</span>}
            </span>
          </div>
        ))}
        <p data-escribiendo className="m-0 flex items-center gap-1 self-start rounded-[10px] rounded-tl-[2px] bg-white px-3 py-2.5 shadow-[0_1px_0_rgb(14_31_43/0.13)]" aria-label={h.escribiendo}>
          {[0, 1, 2].map((d) => (
            <span key={d} data-punto className="size-[6px] rounded-full bg-tinta-8" />
          ))}
        </p>
      </div>
      <div className="relative z-10 flex items-center gap-2 bg-whatsapp-barra px-2.5 pb-[22px] pt-2">
        <span className="grid size-7 place-items-center text-tinta-10">
          <IcoMas tamano={20} />
        </span>
        <span className="flex-1 rounded-full border border-tinta-4 bg-white px-3.5 py-1.5 text-[12px] text-tinta-9">{h.mensaje}</span>
        <span className="grid size-8 place-items-center rounded-full bg-whatsapp text-white">
          <IcoMic tamano={16} />
        </span>
      </div>
    </div>
  );
}

