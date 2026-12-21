import { textos } from "@/lib/textos";
import { Icon, type NombreIcono } from "./Icon";

type Estilo = { texto: string; clase: string; banda: string; icono: NombreIcono };

// Un solo mapa estado → texto, ícono y colores para productos y pedidos. Fondo de color medio (paso 6) y texto oscuro del mismo color; el color dice qué significa (turquesa bien, celeste en camino, lima atención, violeta enviado, tinta cerrado, peligro cancelado).
const estilos = {
  disponible: { texto: textos.estadosProducto.disponible, clase: "bg-turquesa-6 text-turquesa-12 dark:bg-turquesa-11 dark:text-white", banda: "bg-turquesa-9", icono: "check" },
  apartado: { texto: textos.estadosProducto.apartado, clase: "bg-celeste-6 text-celeste-12 dark:bg-celeste-11 dark:text-white", banda: "bg-celeste-9", icono: "reloj" },
  poco_stock: { texto: textos.productos.pocoStock, clase: "bg-lima-6 text-lima-12 dark:bg-lima-11 dark:text-white", banda: "bg-lima-9", icono: "reloj" },
  vendido: { texto: textos.estadosProducto.vendido, clase: "bg-tinta-6 text-tinta-12 dark:bg-noche-6 dark:text-tinta-2", banda: "bg-tinta-8", icono: "moneda" },
  pendiente: { texto: textos.estadosPedido.pendiente, clase: "bg-lima-6 text-lima-12 dark:bg-lima-11 dark:text-white", banda: "bg-lima-9", icono: "reloj" },
  pagado: { texto: textos.estadosPedido.pagado, clase: "bg-turquesa-6 text-turquesa-12 dark:bg-turquesa-11 dark:text-white", banda: "bg-turquesa-9", icono: "moneda" },
  preparando: { texto: textos.estadosPedido.preparando, clase: "bg-celeste-6 text-celeste-12 dark:bg-celeste-11 dark:text-white", banda: "bg-celeste-9", icono: "caja" },
  enviado: { texto: textos.estadosPedido.enviado, clase: "bg-violeta-6 text-violeta-12 dark:bg-violeta-11 dark:text-white", banda: "bg-violeta-9", icono: "camion" },
  entregado: { texto: textos.estadosPedido.entregado, clase: "bg-tinta-6 text-tinta-12 dark:bg-noche-6 dark:text-tinta-2", banda: "bg-tinta-8", icono: "check" },
  cancelado: { texto: textos.estadosPedido.cancelado, clase: "bg-peligro-6 text-peligro-12 dark:bg-peligro-11 dark:text-white", banda: "bg-peligro-9", icono: "x" },
} satisfies Record<string, Estilo>;

export type Estado = keyof typeof estilos;

/** El relleno de un estado, para pintar una banda al lado de una fila o un contador con el mismo color de su chip. */
export const colorDeEstado = (estado: Estado) => estilos[estado].banda;

// Panel: chips de Kora, con color. `banda` es el relleno fuerte para bandas y contadores.
// La landing, el Marketplace y las vitrinas conservan los colores juguetones de siempre.
const clasePublica: Record<Estado, string> = {
  disponible: "bg-(--store-soft,var(--color-accion)) text-(--store-on-soft,var(--color-accion-texto))",
  apartado: "bg-chip-amarillo text-teal-oscuro",
  poco_stock: "bg-(--store-soft,var(--color-accion)) text-(--store-on-soft,var(--color-accion-texto))",
  vendido: "bg-gris-50 text-teal-oscuro",
  pendiente: "bg-chip-amarillo text-teal-oscuro",
  pagado: "bg-rosa text-teal-oscuro",
  preparando: "bg-chip-celeste text-teal-oscuro",
  enviado: "bg-celeste text-teal-oscuro",
  entregado: "bg-teal text-white",
  cancelado: "bg-error-fondo text-error",
};

/** `discreto` quita el borde: para listas donde cada fila lleva un chip y no deben competir. */
export function StatusChip({ estado, texto, publico = false, discreto = false }: { estado: Estado; texto?: string; publico?: boolean; discreto?: boolean }) {
  const e = estilos[estado];
  const forma = publico
    ? `rounded-full border ${discreto ? "border-transparent" : "border-linea"} px-3 py-1 text-sm font-bold ${clasePublica[estado]}`
    : `rounded-full px-3 py-1 text-xs font-medium ${e.clase}`;
  return (
    <span className={`inline-flex items-center gap-1.5 ${forma}`}>
      <Icon nombre={e.icono} className="size-4" />
      {texto ?? e.texto}
    </span>
  );
}
