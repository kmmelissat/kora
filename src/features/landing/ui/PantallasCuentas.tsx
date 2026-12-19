import Image from "next/image";
import { GANANCIA_EJEMPLO, PRODUCTO_EJEMPLO } from "@/domain";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { aDolares } from "@/domain";
import { textos } from "@/lib/textos";
import { IcoAtras, IcoCamara, IcoCampana, IcoCheck, IcoEnlace } from "./Iconos";
import { ALTO, ANCHO, DIAS, curva } from "../curva";
import { BarraEstado, Foto, PestanasApp, Toque, fotoDe } from "./Telefono";

const ej = textos.landing.ejemplos;
const h = textos.landing.historia.pantallas;
const e = textos.landing.escenas;

const ESTADO = {
  pagado: { texto: "Pagado", clases: "bg-turquesa-3 text-turquesa-12" },
  enviado: { texto: "Enviado", clases: "bg-celeste-3 text-celeste-12" },
  preparando: { texto: "Preparando", clases: "bg-lima-4 text-lima-12" },
  pendiente: { texto: "Pendiente", clases: "bg-tinta-3 text-tinta-11" },
  entregado: { texto: "Entregado", clases: "bg-violeta-3 text-violeta-11" },
} as const;

/** Cargar un producto: la foto, el precio y lo que te costó, y de ahí sale lo que ganás. Abajo, el enlace de la tienda. */
export function PantallaProducto() {
  const campos: [string, string][] = [
    [h.campos.nombre, "Chaqueta negra M"],
    [h.campos.precio, formatearDolares(PRODUCTO_EJEMPLO.precio)],
    [h.campos.costo, formatearDolares(PRODUCTO_EJEMPLO.costo)],
    [ej.inventario.columnas[1], "4"],
  ];
  return (
    <div data-tipo="producto" className="relative flex h-full flex-col bg-tinta-1">
      <div className="bg-white">
        <BarraEstado />
        <div className="flex items-center justify-between px-4 pb-2.5">
          <span className="flex items-center gap-1 text-[12px] font-medium text-tinta-10">
            <IcoAtras tamano={16} />
          </span>
          <p className="m-0 text-[14px] font-bold">{h.nuevoProducto}</p>
          <span data-guardar className="relative rounded-full bg-violeta-9 px-3 py-1 text-[11.5px] font-bold text-white">
            <span data-guardar-texto data-final={h.guardado}>{h.guardar}</span>
            <Toque />
          </span>
        </div>
      </div>
      <div data-foto className="relative mx-4 mt-3 h-[138px] overflow-hidden rounded-[18px] bg-tinta-2 shadow-[0_10px_24px_-14px_rgb(14_31_43/0.5)]">
        <Foto slug="chaqueta-negra" tamanos="280px" />
        <span className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-semibold backdrop-blur-sm">
          <IcoCamara tamano={12} />
          {h.cambiarFoto}
        </span>
      </div>
      <div className="mx-4 mt-3 flex flex-col overflow-hidden rounded-[16px] bg-white px-3.5 shadow-[0_1px_0_rgb(14_31_43/0.06)]">
        {campos.map(([nombre, valor], i) => (
          <div key={nombre} data-campo className={`flex items-center justify-between py-2.5 text-[12.5px] ${i > 0 ? "border-t border-tinta-3" : ""}`}>
            <span className="text-tinta-10">{nombre}</span>
            <span data-valor className="font-semibold">
              {valor}
            </span>
          </div>
        ))}
      </div>
      <div data-gana className="mx-4 mt-2.5 flex items-center justify-between rounded-[14px] bg-turquesa-9 px-3.5 py-2.5 text-white shadow-[0_12px_24px_-12px_rgb(25_181_165/0.8)]">
        <span className="text-[12px] font-semibold">{h.campos.ganancia}</span>
        <span className="text-[17px] font-bold">{formatearDolares(PRODUCTO_EJEMPLO.ganancia)}</span>
      </div>
      <div data-enlace className="mx-4 mb-[26px] mt-auto rounded-[16px] bg-noche-1 p-3 text-white">
        <p className="m-0 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wider text-lima-9">
          <IcoEnlace tamano={12} />
          {h.tuEnlace}
        </p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="truncate text-[12.5px] font-medium">{e.enlaceEjemplo}</span>
          <span data-copiar className="relative rounded-full bg-lima-9 px-2.5 py-1 text-[11px] font-bold text-lima-12">
            <span data-copiar-a className="block">{ej.copiar}</span>
            <span data-copiar-b aria-hidden="true" className="absolute inset-0 flex items-center justify-center gap-0.5 whitespace-nowrap rounded-full bg-white opacity-0">
              <IcoCheck tamano={11} />
              {h.copiado}
            </span>
            <Toque />
          </span>
        </div>
      </div>
    </div>
  );
}

/** La lista de pedidos, cada uno con su estado. El #11 pasa de Pendiente a Pagado cuando la pantalla llega. */
export function PantallaPedidos() {
  return (
    <div data-tipo="pedidos" className="relative flex h-full flex-col bg-white">
      <div data-banner aria-hidden="true" className="invisible absolute inset-x-2.5 top-[48px] z-[48] flex items-center gap-2.5 rounded-[20px] bg-white/95 p-2.5 shadow-[0_18px_36px_-12px_rgb(14_31_43/0.45),0_0_0_1px_rgb(14_31_43/0.06)] backdrop-blur-md">
        <Image src="/kora/icono-512.png" alt="" width={34} height={34} className="size-[34px] shrink-0 rounded-[9px]" />
        <div className="min-w-0 flex-1 leading-tight">
          <p className="m-0 flex items-center justify-between text-[11px] font-bold">
            {h.banner.app}
            <span className="font-normal text-tinta-10">{h.banner.ahora}</span>
          </p>
          <p className="m-0 mt-0.5 truncate text-[11.5px] text-tinta-11">
            <span className="font-semibold text-noche-1">{h.banner.titulo}.</span> {ej.pedidos[3].cliente} {h.banner.pago} {formatearDolares(ej.pedidos[3].precio)}
          </p>
        </div>
      </div>
      <BarraEstado />
      <div className="flex items-center justify-between px-4 pb-2">
        <p className="m-0 text-[20px] font-bold tracking-tight">{h.pedidos}</p>
        <span className="relative grid size-8 place-items-center rounded-full bg-tinta-2">
          <IcoCampana tamano={15} />
          <span className="absolute right-1 top-1 size-2 rounded-full bg-peligro-9 ring-2 ring-white" />
        </span>
      </div>
      <div className="flex gap-1.5 px-4 pb-1.5 text-[11px] font-semibold">
        {["Todos", h.porCobrar, "Por enviar"].map((c, i) => (
          <span key={c} className={`rounded-full px-3 py-1 ${i === 0 ? "bg-noche-1 text-white" : "bg-tinta-2 text-tinta-11"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="flex flex-1 flex-col px-4">
        {ej.pedidos.map((p, i) => {
          const est = ESTADO[p.estado];
          const cambia = p.estado === "pendiente";
          return (
            <div key={p.codigo} data-fila className={`flex flex-1 items-center gap-2.5 ${i > 0 ? "border-t border-tinta-3" : ""}`}>
              <span className="relative size-10 shrink-0 overflow-hidden rounded-[11px] bg-tinta-2">
                <Foto slug={fotoDe(p.producto)} tamanos="48px" />
              </span>
              <div className="min-w-0 flex-1 leading-tight">
                <p className="m-0 truncate text-[12.5px] font-semibold">
                  {p.cliente} <span className="font-normal text-tinta-10">{p.codigo}</span>
                </p>
                <p className="m-0 truncate text-[11px] text-tinta-10">{p.producto}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="text-[12.5px] font-bold">{formatearDolares(p.precio)}</span>
                <span className="relative">
                  {cambia && <Toque />}
                  <span data-chip-a={cambia ? "" : undefined} className={`block rounded-full px-2 py-0.5 text-[9.5px] font-bold ${est.clases}`}>
                    {est.texto}
                  </span>
                  {cambia && (
                    <span data-chip-b aria-hidden="true" className={`absolute inset-0 flex items-center justify-center rounded-full text-[9.5px] font-bold opacity-0 ${ESTADO.pagado.clases}`}>
                      {ESTADO.pagado.texto}
                    </span>
                  )}
                </span>
              </div>
            </div>
          );
        })}
      </div>
      <PestanasApp activa={2} />
    </div>
  );
}

/** La ganancia de la semana: el número grande cuenta desde cero (`data-cuenta`), la línea se dibuja y la barra muestra a dónde va lo vendido. */
export function PantallaGanancia() {
  const { ventas, costos, gastos, ganancia } = GANANCIA_EJEMPLO;
  const { d, fin } = curva(DIAS);
  const partes: { nombre: string; valor: number; barra: string; punto: string }[] = [
    { nombre: ej.balance.costos, valor: costos, barra: "bg-celeste-9", punto: "bg-celeste-9" },
    { nombre: ej.balance.gastos, valor: gastos, barra: "bg-violeta-7", punto: "bg-violeta-7" },
    { nombre: ej.balance.ganancia, valor: ganancia, barra: "bg-turquesa-9", punto: "bg-turquesa-9" },
  ];
  return (
    <div data-tipo="ganancia" className="relative flex h-full flex-col bg-tinta-1">
      <div className="bg-white">
        <BarraEstado />
        <div className="flex items-center justify-between px-4 pb-2.5">
          <p className="m-0 text-[20px] font-bold tracking-tight">{h.tabs[3]}</p>
          <span className="flex rounded-full bg-tinta-2 p-0.5 text-[10px] font-semibold text-tinta-10">
            {h.periodos.map((p, i) => (
              <span key={p} className={`rounded-full px-2.5 py-1 ${i === 1 ? "bg-white text-noche-1 shadow-sm" : ""}`}>
                {p}
              </span>
            ))}
          </span>
        </div>
      </div>
      <div className="mx-3 mt-2.5 rounded-[20px] bg-white p-3.5 shadow-[0_1px_0_rgb(14_31_43/0.05),0_14px_30px_-20px_rgb(14_31_43/0.35)]">
        <p className="m-0 text-[11px] font-semibold text-tinta-10">{ej.gananciaSemana}</p>
        <p data-cuenta={ganancia} className="m-0 font-heading text-[52px] leading-[1.05] tracking-tight text-turquesa-11">
          {formatearDolaresSueltos(aDolares(ganancia))}
        </p>
        <div className="relative mt-1">
          <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} className="block w-full overflow-visible" aria-hidden="true">
            <defs>
              <linearGradient id="gan-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="var(--color-turquesa-9)" stopOpacity="0.32" />
                <stop offset="1" stopColor="var(--color-turquesa-9)" stopOpacity="0" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75].map((y) => (
              <line key={y} x1="0" x2={ANCHO} y1={ALTO * y} y2={ALTO * y} stroke="var(--color-tinta-3)" strokeDasharray="3 4" />
            ))}
            <path data-area d={`${d} L${ANCHO},${ALTO} L0,${ALTO} Z`} fill="url(#gan-area)" />
            <path data-trazo d={d} pathLength={1} fill="none" stroke="var(--color-turquesa-9)" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            <circle data-fin cx={fin[0]} cy={fin[1]} r="9" fill="var(--color-turquesa-9)" opacity="0.2" />
            <circle data-fin cx={fin[0]} cy={fin[1]} r="4.5" fill="white" stroke="var(--color-turquesa-9)" strokeWidth="2.6" />
          </svg>
          <span data-tip className="absolute -top-1 right-0 whitespace-nowrap rounded-full bg-noche-1 px-2 py-0.5 text-[10px] font-bold text-white">
            {h.ganasteHoy} +{formatearDolares(PRODUCTO_EJEMPLO.precio)}
          </span>
          <div className="mt-1 flex justify-between text-[9.5px] text-tinta-10">
            {["L", "M", "M", "J", "V", "S", "D"].map((dia, i) => (
              <span key={i} className={i === 6 ? "font-bold text-noche-1" : ""}>
                {dia}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="mx-3 mt-2.5 rounded-[20px] bg-white p-3.5 shadow-[0_1px_0_rgb(14_31_43/0.05),0_14px_30px_-20px_rgb(14_31_43/0.35)]">
        <p className="m-0 flex items-baseline justify-between text-[11px] font-semibold text-tinta-10">
          {h.dondeVa}
          <span className="text-[13px] font-bold text-noche-1">{formatearDolares(ventas)}</span>
        </p>
        <div className="mt-2.5 flex h-2.5 gap-[3px]">
          {partes.map((x) => (
            <span key={x.nombre} data-seg style={{ flexGrow: x.valor }} className={`origin-left rounded-full ${x.barra}`} />
          ))}
        </div>
        <div className="mt-2.5 flex flex-col gap-1.5 text-[12px]">
          {partes.map((x, i) => (
            <div key={x.nombre} data-fila className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-tinta-11">
                <span className={`size-2 rounded-full ${x.punto}`} />
                {x.nombre}
              </span>
              <span className={`font-semibold ${i === 2 ? "text-turquesa-11" : ""}`}>{formatearDolares(x.valor)}</span>
            </div>
          ))}
        </div>
      </div>
      <PestanasApp activa={3} />
    </div>
  );
}
