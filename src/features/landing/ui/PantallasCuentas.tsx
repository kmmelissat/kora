import { GANANCIA_EJEMPLO, PRODUCTO_EJEMPLO } from "@/domain";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { aDolares } from "@/domain";
import { textos } from "@/lib/textos";
import { BarraEstado, Foto, fotoDe } from "./Telefono";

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
    <div className="flex h-full flex-col bg-white">
      <BarraEstado />
      <div className="flex items-center justify-between px-4 pb-2.5">
        <p className="m-0 text-[15px] font-bold">{h.nuevoProducto}</p>
        <span className="text-[12px] font-semibold text-violeta-9">Guardar</span>
      </div>
      <div className="relative mx-4 h-[150px] overflow-hidden rounded-[16px] bg-tinta-2">
        <Foto slug="chaqueta-negra" tamanos="280px" />
      </div>
      <div className="mx-4 mt-3 flex flex-col">
        {campos.map(([nombre, valor]) => (
          <div key={nombre} className="flex items-center justify-between border-b border-tinta-3 py-2.5 text-[12.5px]">
            <span className="text-tinta-10">{nombre}</span>
            <span className="font-semibold">{valor}</span>
          </div>
        ))}
        <div className="mt-2.5 flex items-center justify-between rounded-[12px] bg-turquesa-3 px-3 py-2.5 text-turquesa-12">
          <span className="text-[12px] font-semibold">{h.campos.ganancia}</span>
          <span className="text-[16px] font-bold">{formatearDolares(PRODUCTO_EJEMPLO.ganancia)}</span>
        </div>
      </div>
      <div className="mx-4 mt-auto mb-4 rounded-[14px] bg-noche-1 p-3 text-white">
        <p className="m-0 text-[10.5px] font-semibold uppercase tracking-wider text-lima-9">{h.tuEnlace}</p>
        <div className="mt-1.5 flex items-center justify-between gap-2">
          <span className="truncate text-[12.5px] font-medium">{e.enlaceEjemplo}</span>
          <span className="rounded-full bg-lima-9 px-2.5 py-1 text-[11px] font-bold text-lima-12">{ej.copiar}</span>
        </div>
      </div>
    </div>
  );
}

/** La lista de pedidos, cada uno con su estado. */
export function PantallaPedidos() {
  return (
    <div className="flex h-full flex-col bg-white">
      <BarraEstado />
      <div className="flex items-baseline justify-between px-4 pb-2.5">
        <p className="m-0 text-[17px] font-bold">{h.pedidos}</p>
        <span className="text-[11px] text-tinta-10">{ej.pedidos.length}</span>
      </div>
      <div className="flex gap-1.5 px-4 pb-2 text-[11px] font-semibold">
        {["Todos", "Por cobrar", "Por enviar"].map((c, i) => (
          <span key={c} className={`rounded-full px-3 py-1 ${i === 0 ? "bg-noche-1 text-white" : "bg-tinta-2 text-tinta-11"}`}>
            {c}
          </span>
        ))}
      </div>
      <div className="flex flex-1 flex-col divide-y divide-tinta-3 px-4">
        {ej.pedidos.map((p) => {
          const est = ESTADO[p.estado];
          return (
            <div key={p.codigo} className="flex flex-1 items-center gap-2.5">
              <span className="relative size-10 shrink-0 overflow-hidden rounded-[10px] bg-tinta-2">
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
                <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${est.clases}`}>{est.texto}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const DIAS = [34, 52, 28, 61, 45, 70, 100];

/** La ganancia de la semana. El número grande lleva `data-cuenta` para que la animación lo cuente desde cero. */
export function PantallaGanancia() {
  const { ventas, costos, gastos, ganancia } = GANANCIA_EJEMPLO;
  const filas: [string, string, boolean][] = [
    [ej.balance.ventas, formatearDolares(ventas), false],
    [ej.balance.costos, `− ${formatearDolares(costos)}`, true],
    [ej.balance.gastos, `− ${formatearDolares(gastos)}`, true],
  ];
  return (
    <div className="flex h-full flex-col bg-white">
      <BarraEstado />
      <div className="px-4">
        <p className="m-0 text-[12px] font-semibold text-tinta-10">{h.estaSemana}</p>
        <p className="m-0 mt-1 text-[11px] text-tinta-10">{ej.gananciaSemana}</p>
        <p data-cuenta={ganancia} className="m-0 font-heading text-[64px] leading-[1.05] text-turquesa-11">
          {formatearDolaresSueltos(aDolares(ganancia))}
        </p>
      </div>
      <div className="mx-4 mt-5 flex h-[150px] items-end gap-2">
        {DIAS.map((alto, i) => (
          <span key={i} data-barra style={{ height: `${alto}%` }} className={`flex-1 origin-bottom rounded-[6px] ${i === DIAS.length - 1 ? "bg-turquesa-9" : "bg-tinta-3"}`} />
        ))}
      </div>
      <div className="mx-4 mt-1 flex justify-between text-[9.5px] text-tinta-10">
        {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
          <span key={i} className="flex-1 text-center">
            {d}
          </span>
        ))}
      </div>
      <div className="mx-4 mt-5 flex flex-col text-[12.5px]">
        {filas.map(([nombre, valor, resta]) => (
          <div key={nombre} className="flex items-center justify-between border-b border-tinta-3 py-2.5">
            <span className="text-tinta-11">{nombre}</span>
            <span className={`font-semibold ${resta ? "text-tinta-11" : ""}`}>{valor}</span>
          </div>
        ))}
        <div className="flex items-center justify-between pt-3">
          <span className="font-bold">{ej.balance.ganancia}</span>
          <span className="text-[16px] font-bold text-turquesa-11">{formatearDolares(ganancia)}</span>
        </div>
      </div>
    </div>
  );
}
