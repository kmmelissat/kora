import Image from "next/image";
import type { ReactNode } from "react";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";

const ej = textos.landing.ejemplos;
const h = textos.landing.historia.pantallas;

/** Un teléfono de 300×612: la pantalla va adentro. Es solo marco; el contenido son réplicas de lo que Kora ya hace. */
export function Telefono({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`relative h-[612px] w-[300px] shrink-0 rounded-[48px] bg-noche-1 p-[10px] shadow-[0_50px_80px_-30px_rgb(14_31_43/0.55),0_0_0_1.5px_rgb(255_255_255/0.08)_inset] ${className}`}
    >
      <div className="relative size-full overflow-hidden rounded-[38px] bg-white text-noche-1">
        {children}
        <span aria-hidden="true" className="absolute left-1/2 top-2.5 z-30 h-[22px] w-[78px] -translate-x-1/2 rounded-full bg-noche-1" />
      </div>
    </div>
  );
}

/** La hora y la batería de arriba. */
export function BarraEstado({ oscura = false }: { oscura?: boolean }) {
  return (
    <div aria-hidden="true" className={`relative z-20 flex h-11 items-end justify-between px-6 pb-1 text-[12px] font-semibold ${oscura ? "text-white" : "text-noche-1"}`}>
      <span>9:41</span>
      <span className="flex items-center gap-1">
        <span className="h-[9px] w-[15px] rounded-[2px] bg-current opacity-80" />
        <span className="h-[9px] w-[5px] rounded-[1px] bg-current opacity-40" />
      </span>
    </div>
  );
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
    <div className="flex h-full flex-col bg-white">
      <BarraEstado />
      <div className="flex items-center gap-2.5 px-4 pb-3">
        <span className="grid size-9 place-items-center rounded-full bg-violeta-9 text-[14px] font-bold text-white">M</span>
        <div className="leading-tight">
          <p className="m-0 text-[14px] font-bold">{ej.tienda.nombre}</p>
          <p className="m-0 text-[11px] text-tinta-10">{h.productos} · 12</p>
        </div>
      </div>
      <div className="flex gap-1.5 px-4 pb-3 text-[11px] font-semibold">
        {["Todo", "Ropa", "Accesorios"].map((c, i) => (
          <span key={c} className={`rounded-full px-3 py-1 ${i === 0 ? "bg-noche-1 text-white" : "bg-tinta-2 text-tinta-11"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-2 content-start gap-x-3 gap-y-3.5 overflow-hidden px-4">
        {lista.map((p) => (
          <div key={p.nombre}>
            <div className="relative aspect-square overflow-hidden rounded-[14px] bg-tinta-2">
              <Foto slug={p.foto} />
              {p.nombre === "Bolso de cuero" && <span className="absolute left-1.5 top-1.5 rounded-full bg-lima-9 px-2 py-0.5 text-[9px] font-bold text-lima-12">{ej.queda(1)}</span>}
            </div>
            <p className="m-0 mt-1.5 truncate text-[12px] font-medium">{p.nombre}</p>
            <p className="m-0 text-[13px] font-bold">{formatearDolares(p.precio)}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Un chat de WhatsApp de cualquier martes. */
export function PantallaChat() {
  return (
    <div className="flex h-full flex-col bg-tinta-2">
      <div className="bg-white">
        <BarraEstado />
        <div className="flex items-center gap-2.5 border-b border-tinta-3 px-4 pb-2.5">
          <span aria-hidden="true" className="text-[18px] leading-none text-tinta-10">
            ‹
          </span>
          <span className="grid size-8 place-items-center rounded-full bg-celeste-4 text-[12px] font-bold text-celeste-12">AM</span>
          <div className="leading-tight">
            <p className="m-0 text-[13px] font-bold">Ana M.</p>
            <p className="m-0 text-[10.5px] text-turquesa-11">en línea</p>
          </div>
        </div>
      </div>
      <div className="flex flex-1 flex-col justify-end gap-1.5 overflow-hidden px-3 pb-2">
        <p className="m-0 mb-1 self-center rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-tinta-10 shadow-sm">{h.hoy}</p>
        {ej.chat.map((m, i) => (
          <div
            key={i}
            className={`max-w-[80%] rounded-[14px] px-2.5 py-1.5 text-[12.5px] leading-snug shadow-[0_1px_0_rgb(14_31_43/0.08)] ${
              m.lado === "yo" ? "self-end rounded-br-[4px] bg-lima-5 text-lima-12" : "self-start rounded-bl-[4px] bg-white text-noche-1"
            }`}
          >
            {m.texto}
            <span className="ml-2 inline-block align-bottom text-[9.5px] text-tinta-10">
              {m.hora}
              {m.lado === "yo" && " ✓✓"}
            </span>
          </div>
        ))}
        <p className="m-0 self-start rounded-[14px] rounded-bl-[4px] bg-white px-2.5 py-1.5 text-[11.5px] italic text-tinta-10 shadow-[0_1px_0_rgb(14_31_43/0.08)]">{h.escribiendo}</p>
      </div>
      <div className="flex items-center gap-2 bg-white px-3 py-2.5">
        <span className="flex-1 rounded-full bg-tinta-2 px-3.5 py-2 text-[12px] text-tinta-10">{h.mensaje}</span>
        <span className="grid size-8 place-items-center rounded-full bg-turquesa-9 text-[13px] font-bold text-white">➤</span>
      </div>
    </div>
  );
}
