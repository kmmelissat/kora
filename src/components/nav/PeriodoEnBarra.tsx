"use client";

import { useSearchParams } from "next/navigation";
import { fechaLocalDe } from "@/domain";
import { periodoInicio } from "@/features/home/periodoInicio";
import { SelectorPeriodo } from "@/features/home/ui/SelectorPeriodo";

/** "2026-12-07" → "07/12/2026" */
const ddmmaaaa = (fecha: string) => fecha.split("-").reverse().join("/");

/** El selector de fechas de Inicio y Balance, que vive en la barra de arriba. Lee el periodo de la dirección, igual que la página. */
export function PeriodoEnBarra({ ruta = "/inicio" }: { ruta?: "/inicio" | "/balance/detalle" }) {
  const q = useSearchParams();
  const ahora = new Date();
  const { modo, periodo, titulo, hasta } = periodoInicio(q.get("p") ?? "", q.get("desde") ?? "", q.get("hasta") ?? "", ahora);
  // `hastaFecha` no se incluye: el último día es `hasta`
  const etiqueta = modo === "todo" ? titulo : `${ddmmaaaa(periodo.desdeFecha)} - ${ddmmaaaa(hasta)}`;
  return <SelectorPeriodo modo={modo} etiqueta={etiqueta} desde={periodo.desdeFecha} hasta={hasta} hoy={fechaLocalDe(ahora)} ruta={ruta} />;
}
