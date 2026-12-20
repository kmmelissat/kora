import Link from "next/link";
import { textos } from "@/lib/textos";

const t = textos.acceso;

/** Un corte de la esquina del panel: dos rellenos curvos hacen que la esquina "muerda" la imagen. */
const relleno = "absolute size-7 [background:radial-gradient(circle_at_var(--cx)_var(--cy),transparent_27.5px,var(--fondo)_28px)]";
const botonRedondo =
  "grid size-[60px] place-items-center rounded-full bg-tinta-2 text-tinta-12 transition-colors hover:bg-tinta-3 dark:bg-noche-4 dark:text-white dark:hover:bg-noche-3";

/**
 * El panel de la derecha de las pantallas de acceso: una imagen, la ganancia del día y una tarjeta con el enlace de la tienda y un pedido en camino.
 * Las dos esquinas con botón redondo son enlaces de verdad: volver al inicio y mirar el Marketplace.
 */
export function PanelVisual() {
  return (
    <div className="relative hidden overflow-hidden rounded-[36px] md:order-first [--fondo:var(--color-superficie)] md:block">
      {/* La imagen (hecha con IA para Kora): una emprendedora empacando un pedido, con la paleta de la marca */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/acceso-retrato.jpg" alt="" aria-hidden="true" className="absolute inset-0 size-full object-cover object-[50%_65%]" />

      {/* La ganancia del día, flotando */}
      <div className="absolute right-[10%] top-[18%] rotate-3 rounded-full border border-white/50 bg-white/40 py-2 pl-2 pr-5 text-tinta-12 backdrop-blur-md">
        <span className="flex items-center gap-3 text-sm">
          <span aria-hidden="true" className="grid size-8 place-items-center rounded-full bg-tinta-12 text-lima-9">↗</span>
          {t.visual.ganancia.etiqueta}
          <b className="font-heading text-lg font-normal">{t.visual.ganancia.monto}</b>
        </span>
      </div>

      {/* Tarjeta de vidrio: el enlace de la tienda y el seguimiento de un pedido */}
      <div className="absolute bottom-7 left-7 w-[min(340px,62%)] rounded-3xl border border-white/50 bg-white/45 p-4 text-tinta-12 backdrop-blur-md">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="text-tinta-11">{t.visual.tienda.etiqueta}</span>
          <span className="rounded-full bg-tinta-12 px-3 py-1 text-xs font-medium text-white">{t.visual.tienda.enlace}</span>
        </div>
        <p className="font-heading mt-3 text-lg leading-tight">{t.visual.pedido.titulo}</p>
        <ol className="mt-2 grid grid-cols-4 gap-1.5">
          {t.visual.pedido.pasos.map((paso, i) => (
            <li key={paso} className="flex flex-col gap-1.5">
              <span className={`h-1.5 rounded-full ${i < t.visual.pedido.actual ? "bg-tinta-12" : "bg-tinta-12/20"}`} />
              <span className={`text-[11px] ${i === t.visual.pedido.actual - 1 ? "font-semibold" : "text-tinta-11"}`}>{paso}</span>
            </li>
          ))}
        </ol>
      </div>

      {/* Esquina de arriba a la izquierda: volver al inicio */}
      <div className="absolute left-0 top-0 grid size-[84px] place-items-center rounded-br-[28px] bg-[var(--fondo)]">
        <Link href="/" aria-label={t.volver} title={t.volver} className={botonRedondo}>
          <span aria-hidden="true">←</span>
        </Link>
      </div>
      <span aria-hidden="true" className={`${relleno} left-[84px] top-0 [--cx:100%] [--cy:100%]`} />
      <span aria-hidden="true" className={`${relleno} left-0 top-[84px] [--cx:100%] [--cy:100%]`} />

      {/* Esquina de abajo a la derecha: mirar el Marketplace */}
      <div className="absolute bottom-0 right-0 grid size-[84px] place-items-center rounded-tl-[28px] bg-[var(--fondo)]">
        <Link href="/marketplace" aria-label={t.explorar} title={t.explorar} className={botonRedondo}>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
      <span aria-hidden="true" className={`${relleno} bottom-[84px] right-0 [--cx:0%] [--cy:0%]`} />
      <span aria-hidden="true" className={`${relleno} bottom-0 right-[84px] [--cx:0%] [--cy:0%]`} />
    </div>
  );
}
