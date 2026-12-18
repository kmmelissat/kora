import type { EstadoPedido } from "./pedido";

export const ESTADOS_PEDIDO: readonly EstadoPedido[] = ["pendiente", "pagado", "preparando", "enviado", "entregado", "cancelado"];

export type TransicionPedido = { desde: EstadoPedido; hacia: EstadoPedido; cuando: string };

/**
 * Por dónde puede pasar un pedido. Es la misma regla que aplica la base en cambiar_estado_pedido (más el cobro, que lo
 * pasa a pagado): la prueba de al lado compara las dos y dibuja docs/diagramas/estados-del-pedido.md.
 */
export const TRANSICIONES_PEDIDO: readonly TransicionPedido[] = [
  { desde: "pendiente", hacia: "pagado", cuando: "se cobra todo" },
  { desde: "pendiente", hacia: "preparando", cuando: "es contra entrega" },
  { desde: "pagado", hacia: "preparando", cuando: "se empieza a preparar" },
  { desde: "preparando", hacia: "enviado", cuando: "sale con la paquetera" },
  { desde: "enviado", hacia: "entregado", cuando: "llega" },
  ...(["pendiente", "pagado", "preparando", "enviado"] as const).map((desde) => ({ desde, hacia: "cancelado" as const, cuando: "se cancela" })),
];

export const puedePasar = (desde: EstadoPedido, hacia: EstadoPedido): boolean =>
  TRANSICIONES_PEDIDO.some((t) => t.desde === desde && t.hacia === hacia);

/** El diagrama de estados en Mermaid (GitHub lo dibuja), para revisar la intención mirando y no leyendo código. */
export function diagramaDePedido(): string {
  const lineas = ["stateDiagram-v2", "  [*] --> pendiente"];
  for (const t of TRANSICIONES_PEDIDO) lineas.push(`  ${t.desde} --> ${t.hacia}: ${t.cuando}`);
  lineas.push("  entregado --> [*]", "  cancelado --> [*]");
  return lineas.join("\n");
}
