import { textos } from "@/lib/textos";
import { Icon, type NombreIcono } from "./Icon";

type Tono = "ok" | "aviso" | "error" | "accion" | "neutro";
type Estilo = { texto: string; tono: Tono; icono: NombreIcono };

// Un solo mapa estado → texto y tono para productos y pedidos. En el panel el estado es una píldora sin punto ni ícono: solo la palabra, con la paleta viva del kit
// (verde bien, ámbar atención, rojo problema, violeta en curso, gris cerrado). El ícono lo usan solo las vitrinas públicas.
const estilos = {
  disponible: { texto: textos.estadosProducto.disponible, tono: "ok", icono: "check" },
  apartado: { texto: textos.estadosProducto.apartado, tono: "accion", icono: "reloj" },
  poco_stock: { texto: textos.productos.pocoStock, tono: "aviso", icono: "reloj" },
  vendido: { texto: textos.estadosProducto.vendido, tono: "neutro", icono: "moneda" },
  pendiente: { texto: textos.estadosPedido.pendiente, tono: "aviso", icono: "reloj" },
  pagado: { texto: textos.estadosPedido.pagado, tono: "ok", icono: "moneda" },
  preparando: { texto: textos.estadosPedido.preparando, tono: "accion", icono: "caja" },
  enviado: { texto: textos.estadosPedido.enviado, tono: "accion", icono: "camion" },
  entregado: { texto: textos.estadosPedido.entregado, tono: "ok", icono: "check" },
  cancelado: { texto: textos.estadosPedido.cancelado, tono: "error", icono: "x" },
} satisfies Record<string, Estilo>;

const clasePorTono: Record<Tono, string> = {
  ok: "bg-estado-ok-fondo text-estado-ok-texto",
  aviso: "bg-estado-aviso-fondo text-estado-aviso-texto",
  error: "bg-estado-error-fondo text-estado-error-texto",
  accion: "bg-estado-accion-fondo text-estado-accion-texto",
  neutro: "bg-estado-neutro-fondo text-estado-neutro-texto",
};

const bandaPorTono: Record<Tono, string> = {
  ok: "bg-estado-ok-texto",
  aviso: "bg-estado-aviso-texto",
  error: "bg-estado-error-texto",
  accion: "bg-estado-accion-texto",
  neutro: "bg-estado-neutro-texto",
};

export type Estado = keyof typeof estilos;

/** El relleno de un estado, para pintar una banda al lado de una fila o un contador con el mismo color de su chip. */
export const colorDeEstado = (estado: Estado) => bandaPorTono[estilos[estado].tono];

// Panel: chips de Kora, con color. `banda` es el relleno fuerte para bandas y contadores.
// La landing, el Marketplace y las vitrinas conservan los colores juguetones de siempre.
const clasePublica: Record<Estado, string> = {
  disponible: "bg-(--store-soft,var(--color-accion)) text-(--store-on-soft,var(--color-accion-texto))",
  apartado: "bg-chip-amarillo text-teal-oscuro",
  poco_stock: "bg-(--store-soft,var(--color-accion)) text-(--store-on-soft,var(--color-accion-texto))",
  vendido: "bg-superficie-2 text-teal-oscuro",
  pendiente: "bg-chip-amarillo text-teal-oscuro",
  pagado: "bg-rosa text-teal-oscuro",
  preparando: "bg-chip-celeste text-teal-oscuro",
  enviado: "bg-celeste text-teal-oscuro",
  entregado: "bg-teal text-white",
  cancelado: "bg-estado-error-fondo text-estado-error-texto",
};

/** `discreto` quita el borde: para listas donde cada fila lleva un chip y no deben competir. */
export function StatusChip({ estado, texto, publico = false, discreto = false }: { estado: Estado; texto?: string; publico?: boolean; discreto?: boolean }) {
  const e = estilos[estado];
  if (!publico) {
    return (
      <span className={`inline-flex h-6 items-center rounded-full px-2.5 text-xs font-semibold whitespace-nowrap ${clasePorTono[e.tono]}`}>
        {texto ?? e.texto}
      </span>
    );
  }
  const forma = `rounded-full border ${discreto ? "border-transparent" : "border-linea"} px-3 py-1 text-sm font-bold ${clasePublica[estado]}`;
  return (
    <span className={`inline-flex items-center gap-1.5 ${forma}`}>
      <Icon nombre={e.icono} className="size-4" />
      {texto ?? e.texto}
    </span>
  );
}
