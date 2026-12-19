import { aCentavos, type DescuentoJoinlist } from "@/domain";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";

const t = textos.joinlist;

/** "30% menos en tu plan, durante 3 meses". */
export const descuentoEnTexto = (d: DescuentoJoinlist): string =>
  `${d.tipo === "porcentaje" ? t.porcentaje(d.valor) : t.monto(formatearDolares(aCentavos(d.valor)))}, ${t.duracion(d.meses)}`;
