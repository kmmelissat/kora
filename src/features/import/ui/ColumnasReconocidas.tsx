"use client";

import { estiloCard } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import { ListaDesplegable } from "@/components/ui/ListaDesplegable";
import { textos } from "@/lib/textos";
import { CAMPOS, type Campo, type Mapeo } from "../mapeo";
import { REQUERIDOS } from "./PiezasImportar";

const t = textos.productos.importar;
const EJEMPLOS = 3;

/**
 * «Reconocí estas columnas»: cada columna del archivo con unos ejemplos de lo que trae y lo que Kora cree que es.
 * Se corrige ahí mismo. Va abierta solo si falta el nombre o el precio; si no, plegada en una línea.
 */
export function ColumnasReconocidas({
  encabezados,
  filas,
  mapeo,
  alCambiar,
}: {
  encabezados: string[];
  filas: string[][];
  mapeo: Mapeo;
  /** `campo` vacío = no importar esa columna */
  alCambiar: (columna: number, campo: Campo | "") => void;
}) {
  const campoDe = new Map<number, Campo>();
  for (const c of CAMPOS) if (mapeo[c] !== undefined) campoDe.set(mapeo[c]!, c);
  const faltan = REQUERIDOS.filter((c) => mapeo[c] === undefined);
  const listas = campoDe.size;

  return (
    <details open={faltan.length > 0} className={estiloCard({ className: "p-0" })}>
      <summary className="flex cursor-pointer items-start justify-between gap-3 px-5 py-4">
        <span className="min-w-0">
          <span className="flex items-center gap-2 text-lg font-semibold leading-tight">
            <Icon nombre={faltan.length ? "alerta" : "check"} className={`size-5 ${faltan.length ? "text-error" : "text-estado-ok-texto"}`} />
            {t.reconoci.titulo}
          </span>
          <span className="mt-0.5 block text-sm text-texto-2">{t.reconoci.conteo(listas, encabezados.length)}</span>
        </span>
        <span className="shrink-0 text-sm font-medium text-primary">{t.cambiarColumnas}</span>
      </summary>
      <div className="flex flex-col border-t border-linea">
        {faltan.length > 0 && <p className="px-5 pt-3 text-sm text-error">{t.requeridos}</p>}
        <ul className="divide-y divide-linea">
          {encabezados.map((h, i) => {
            const campo = campoDe.get(i);
            const ejemplos = filas
              .slice(0, EJEMPLOS)
              .map((f) => (f[i] ?? "").trim())
              .filter(Boolean);
            return (
              <li key={i} className="grid items-center gap-x-4 gap-y-2 px-5 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7rem]">
                <div className="min-w-0">
                  <p className="truncate font-medium">{h || `(${i + 1})`}</p>
                  <p className="truncate text-sm text-texto-2">{ejemplos.length ? ejemplos.join(", ") : "—"}</p>
                </div>
                <ListaDesplegable
                  valor={campo ?? ""}
                  alCambiar={(v) => alCambiar(i, v as Campo | "")}
                  opciones={[
                    { valor: "", etiqueta: t.noIncluir },
                    ...CAMPOS.filter((c) => c === campo || mapeo[c] === undefined).map((c) => ({ valor: c, etiqueta: t.campos[c] })),
                  ]}
                  placeholder={t.noIncluir}
                />
                <span
                  className={`w-fit rounded-full px-3 py-1 text-xs font-semibold ${campo ? "bg-estado-ok-fondo text-estado-ok-texto" : "bg-estado-neutro-fondo text-estado-neutro-texto"}`}
                >
                  {campo ? t.reconoci.lista : t.reconoci.omitida}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
