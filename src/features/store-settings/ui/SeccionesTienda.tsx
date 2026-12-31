import { PestanasLinea } from "@/components/nav/PestanasLinea";
import { textos } from "@/lib/textos";

const t = textos.ajustes.tienda.indice;

const SECCIONES = [
  { id: "tienda", etiqueta: t.tienda },
  { id: "vitrina", etiqueta: t.vitrina },
  { id: "apariencia", etiqueta: t.apariencia },
  { id: "ventas", etiqueta: t.ventas },
  { id: "pagos", etiqueta: t.pagos },
  { id: "envios", etiqueta: t.envios },
] as const;

export type IdSeccion = (typeof SECCIONES)[number]["id"];

/** `/ajustes/tienda` o `/ajustes/tienda?seccion=pagos`. Si el valor no cuadra, cae en tu tienda. */
export function idSeccion(valor: unknown): IdSeccion {
  return SECCIONES.some((s) => s.id === valor) ? (valor as IdSeccion) : "tienda";
}

function hrefSeccion(id: IdSeccion) {
  return id === "tienda" ? "/ajustes/tienda" : (`/ajustes/tienda?seccion=${id}` as const);
}

export function SeccionesTienda({ activa }: { activa: IdSeccion }) {
  return <PestanasLinea etiqueta={t.etiqueta} activa={activa} items={SECCIONES.map((s) => ({ id: s.id, etiqueta: s.etiqueta, href: hrefSeccion(s.id) }))} />;
}
