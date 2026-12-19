import type { ReactElement, ReactNode } from "react";
import { GANANCIA_EJEMPLO, aDolares } from "@/domain";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { ALTO, ANCHO, DIAS, curva } from "../curva";
import { avance, llenado } from "../mini";
import { IcoAtras, IcoBuscar, IcoCheck, IcoEnlace, IcoMas } from "./Iconos";
import { Foto, fotoDe } from "./Telefono";

const t = textos.landing;
const ej = t.ejemplos;
const h = t.historia.pantallas;

/** El fondo de cada miniatura: un color por función, para que el escenario cambie de ánimo al bajar. */
export const FONDO_MINI: Record<string, string> = {
  catalogo: "bg-lima-5 text-noche-1",
  inventario: "bg-celeste-4 text-noche-1",
  pedidos: "bg-violeta-4 text-noche-1",
  envios: "bg-turquesa-5 text-noche-1",
  ganancia: "bg-noche-1 text-white",
};

const tarjeta = "rounded-[16px] bg-white text-noche-1 shadow-[0_0_0_1px_rgb(14_31_43/0.07),0_8px_18px_-12px_rgb(14_31_43/0.35)]";

/** Una pantalla de la app sin marco: el título de la sección con su acción y, debajo, las tarjetas de siempre. */
function Pantalla({ titulo, atras = false, claro = false, accion, children }: { titulo: string; atras?: boolean; claro?: boolean; accion?: ReactNode; children: ReactNode }) {
  return (
    <div className="flex h-full flex-col justify-center gap-2.5" style={{ zoom: 1.1 }}>
      <div data-mini-in className="flex items-center gap-2 px-1">
        {atras && (
          <span className={`-ml-1 ${claro ? "text-white" : "text-noche-1"}`}>
            <IcoAtras tamano={22} />
          </span>
        )}
        <p className="m-0 min-w-0 flex-1 truncate font-heading text-[26px] leading-tight">{titulo}</p>
        {accion}
      </div>
      {children}
    </div>
  );
}

const botonRedondo = (
  <span className="grid size-8 place-items-center rounded-full bg-noche-1 text-white">
    <IcoMas tamano={16} />
  </span>
);

function Catalogo() {
  const lista = [0, 3, 1, 5].map((i) => ej.productos[i]);
  const hay = new Map<string, number>(ej.inventario.filas.map(([nombre, n]) => [String(nombre), Number(n)]));
  return (
    <Pantalla titulo={h.productos} accion={botonRedondo}>
      <div data-mini-in className="flex items-center gap-2 rounded-[14px] bg-violeta-3 p-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white text-violeta-11">
          <IcoEnlace tamano={14} />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="m-0 text-[10px] font-semibold text-violeta-11">{h.tuEnlace}</p>
          <p className="m-0 truncate text-[12px] font-bold">{t.escenas.enlaceEjemplo}</p>
        </div>
        <span className="rounded-full bg-noche-1 px-3 py-1.5 text-[10.5px] font-bold text-white">{ej.copiar}</span>
      </div>
      {lista.map((p) => (
        <div key={p.nombre} data-mini-in className={`${tarjeta} flex items-center gap-3 p-2.5`}>
          <span className="relative size-[52px] shrink-0 overflow-hidden rounded-[11px] bg-tinta-2">
            <Foto slug={p.foto} tamanos="56px" />
          </span>
          <div className="min-w-0 flex-1 leading-tight">
            <p className="m-0 truncate text-[13px] font-semibold">{p.nombre}</p>
            <p className="m-0 mt-0.5 text-[11px] text-tinta-10">{hay.get(p.nombre) ?? 0} en inventario</p>
          </div>
          <span className="text-[14px] font-bold">{formatearDolares(p.precio)}</span>
        </div>
      ))}
    </Pantalla>
  );
}

function Inventario() {
  const { filas, titulo } = ej.inventario;
  return (
    <Pantalla titulo={titulo}>
      <div data-mini-in className="flex items-center gap-2 rounded-full bg-white px-3 py-2 text-[12px] text-tinta-9 shadow-[0_0_0_1px_rgb(14_31_43/0.07)]">
        <IcoBuscar tamano={14} />
        {h.buscar}
      </div>
      {filas.map(([nombre, cantidad]) => {
        const poco = Number(cantidad) <= 1;
        return (
          <div key={nombre} data-mini-in className={`${tarjeta} flex items-center gap-3 p-2.5`}>
            <span className="relative size-11 shrink-0 overflow-hidden rounded-[10px] bg-tinta-2">
              <Foto slug={fotoDe(String(nombre))} tamanos="48px" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="m-0 truncate text-[12.5px] font-semibold">{nombre}</p>
              <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-tinta-3">
                <span data-mini-fill style={{ width: `${llenado(Number(cantidad), 12)}%` }} className={`block h-full origin-left rounded-full ${poco ? "bg-peligro-9" : "bg-turquesa-9"}`} />
              </span>
            </div>
            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${poco ? "bg-peligro-3 text-peligro-10" : "bg-tinta-2"}`}>{poco ? ej.queda(Number(cantidad)) : cantidad}</span>
          </div>
        );
      })}
    </Pantalla>
  );
}

function Pedidos() {
  const { titulo, pasos, activo } = ej.pedidoDetalle;
  const p = ej.pedidos[0];
  return (
    <Pantalla titulo={titulo} atras>
      <div data-mini-in className={`${tarjeta} flex items-center gap-3 p-3`}>
        <span className="relative size-12 shrink-0 overflow-hidden rounded-[11px] bg-tinta-2">
          <Foto slug={fotoDe(p.producto)} tamanos="56px" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="m-0 truncate text-[13px] font-semibold">{p.producto}</p>
          <p className="m-0 mt-0.5 text-[11px] text-tinta-10">{p.cliente}</p>
        </div>
        <span className="text-[15px] font-bold">{formatearDolares(p.precio)}</span>
      </div>
      <ol className={`${tarjeta} m-0 flex list-none flex-col p-4`}>
        {pasos.map((paso, i) => {
          const hecho = i < activo;
          const ahora = i === activo;
          return (
            <li key={paso} data-mini-in className="relative flex items-center gap-3 pb-[14px] last:pb-0">
              {i < pasos.length - 1 && <span aria-hidden="true" className={`absolute left-[10px] top-5 h-[calc(100%-8px)] w-0.5 ${hecho ? "bg-turquesa-9" : "bg-tinta-3"}`} />}
              <span className={`relative grid size-[22px] place-items-center rounded-full text-white ${hecho ? "bg-turquesa-9" : ahora ? "bg-violeta-9" : "bg-tinta-3"}`}>
                {hecho && <IcoCheck tamano={12} />}
                {ahora && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-violeta-9/50" />}
              </span>
              <span className={`text-[13px] ${ahora ? "font-bold" : hecho ? "font-medium" : "text-tinta-10"}`}>{paso}</span>
            </li>
          );
        })}
      </ol>
      <span data-mini-in className="flex h-10 items-center justify-center rounded-full bg-noche-1 text-[12.5px] font-bold text-white">
        {ej.pedidoDetalle.avanzar}
      </span>
    </Pantalla>
  );
}

function Envios() {
  const { titulo, pasos, activo, tarifa, precioEnvio, llegada } = ej.envio;
  const p = ej.pedidos[1];
  return (
    <Pantalla titulo={titulo} atras>
      <div data-mini-in className={`${tarjeta} p-3.5`}>
        <p className="m-0 text-[12px] text-tinta-10">
          {p.codigo} · {p.cliente}
        </p>
        <div className="relative mt-5 flex justify-between">
          <span aria-hidden="true" className="absolute left-[18px] right-[18px] top-[11px] h-1 rounded-full bg-tinta-3" />
          <span aria-hidden="true" data-mini-fill style={{ width: `calc((100% - 36px) * ${avance(activo, pasos.length)} / 100)` }} className="absolute left-[18px] top-[11px] h-1 origin-left rounded-full bg-turquesa-9" />
          {pasos.map((paso, i) => (
            <div key={paso} className="relative z-10 flex w-9 flex-col items-center gap-1.5 text-center">
              <span className={`relative grid size-[26px] place-items-center rounded-full text-white ${i < activo ? "bg-turquesa-9" : i === activo ? "bg-violeta-9" : "bg-tinta-3"}`}>
                {i < activo && <IcoCheck tamano={13} />}
                {i === activo && <span aria-hidden="true" className="absolute inset-0 animate-ping rounded-full bg-violeta-9/50" />}
              </span>
              <span className={`w-[52px] text-[9.5px] leading-tight ${i === activo ? "font-bold" : "text-tinta-10"}`}>{paso}</span>
            </div>
          ))}
        </div>
      </div>
      <div data-mini-in className={`${tarjeta} flex items-center justify-between px-3.5 py-3`}>
        <span className="text-[12px] font-semibold">{tarifa}</span>
        <span className="rounded-full bg-lima-9 px-2.5 py-1 text-[12px] font-bold text-lima-12">{formatearDolares(precioEnvio)}</span>
      </div>
      <div data-mini-in className={`${tarjeta} flex items-center justify-between px-3.5 py-3 text-[12px]`}>
        <span className="font-semibold">{llegada}</span>
        <span className="text-tinta-10">{p.producto}</span>
      </div>
      <span data-mini-in className="flex h-10 items-center justify-center gap-2 rounded-full bg-noche-1 text-[12.5px] font-bold text-white">
        <IcoEnlace tamano={14} />
        {ej.copiar}
      </span>
    </Pantalla>
  );
}

function Ganancia() {
  const { d, fin } = curva(DIAS);
  return (
    <Pantalla claro titulo={h.tabs[3]}>
      <div data-mini-in className="flex gap-1 rounded-full bg-white/10 p-1 text-center text-[11px] font-semibold text-white/70">
        {h.periodos.map((per, i) => (
          <span key={per} className={`flex-1 rounded-full py-1 ${i === 1 ? "bg-white text-noche-1" : ""}`}>
            {per}
          </span>
        ))}
      </div>
      <div data-mini-in className="rounded-[18px] bg-white/[0.07] p-3.5 text-white">
        <p className="m-0 text-[11px] font-semibold text-white/70">{ej.gananciaSemana}</p>
        <p className="m-0 font-heading text-[48px] leading-none tracking-tight text-lima-9">{formatearDolaresSueltos(aDolares(GANANCIA_EJEMPLO.ganancia))}</p>
        <div className="relative mt-3 h-[88px]">
          <svg viewBox={`0 0 ${ANCHO} ${ALTO}`} preserveAspectRatio="none" className="block size-full overflow-visible" aria-hidden="true">
            <path d={d} fill="none" stroke="var(--color-lima-9)" strokeWidth="3" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>
          <span aria-hidden="true" style={{ left: `${(fin[0] / ANCHO) * 100}%`, top: `${(fin[1] / ALTO) * 100}%` }} className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-[2.5px] border-lima-9 bg-noche-1 shadow-[0_0_0_5px_rgb(197_246_90/0.25)]" />
        </div>
      </div>
      <div data-mini-in className="grid grid-cols-3 gap-2 text-center">
        {[
          [ej.balance.ventas, GANANCIA_EJEMPLO.ventas],
          [ej.balance.costos, GANANCIA_EJEMPLO.costos],
          [ej.balance.gastos, GANANCIA_EJEMPLO.gastos],
        ].map(([nombre, valor]) => (
          <div key={nombre} className={`${tarjeta} px-2 py-2.5`}>
            <p className="m-0 truncate text-[10px] text-tinta-10">{nombre}</p>
            <p className="m-0 mt-0.5 text-[14px] font-bold">{formatearDolares(Number(valor))}</p>
          </div>
        ))}
      </div>
    </Pantalla>
  );
}

const MINIS: Record<string, () => ReactElement> = { catalogo: Catalogo, inventario: Inventario, pedidos: Pedidos, envios: Envios, ganancia: Ganancia };

/** La miniatura de una función de Kora: tarjetas como las de la app, con los mismos datos de ejemplo del teléfono de la portada. */
export function MiniFuncion({ clave }: { clave: string }) {
  const Mini = MINIS[clave];
  return Mini ? <Mini /> : null;
}
