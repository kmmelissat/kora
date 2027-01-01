"use client";

import { Table2 } from "lucide-react";
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { BotonKora, estiloBotonKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { MensajeError } from "@/components/ui/MensajeError";
import { SeccionTarjeta } from "@/components/ui/SeccionTarjeta";
import { textos } from "@/lib/textos";
import { CAMPOS, type Campo } from "../mapeo";
import { AbanicoHojas } from "./AbanicoHojas";

const t = textos.productos.importar;
const ACEPTA =
  ".csv,.tsv,.xlsx,.xlsm,text/csv,text/tab-separated-values,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
export const REQUERIDOS: Campo[] = ["nombre", "precio"];

export function ZonaCarga({
  pendiente,
  error,
  alElegir,
  alLeer,
}: {
  pendiente: boolean;
  error: string;
  alElegir: (e: ChangeEvent<HTMLInputElement>) => void;
  alLeer: (f: File) => void;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [encima, setEncima] = useState(false);

  function soltadas(e: DragEvent) {
    e.preventDefault();
    setEncima(false);
    const f = e.dataTransfer.files[0];
    if (f && !pendiente) void alLeer(f);
  }

  return (
    <SeccionTarjeta titulo={t.paso2.titulo} ayuda={t.paso2.ayuda}>
      <div
        role="region"
        aria-labelledby={`${id}-t`}
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) setEncima(false);
        }}
        onDrop={soltadas}
        className={`group/zona flex flex-col items-center justify-center gap-4 rounded-xl border border-dashed px-5 py-10 text-center transition-colors duration-150 ${encima ? "border-primary bg-estado-accion-fondo" : "border-linea bg-superficie-2 dark:bg-noche-3"}`}
      >
        <div className={`transition-transform duration-150 ${encima ? "scale-105" : ""}`}>
          <AbanicoHojas />
        </div>
        <div className="flex flex-col gap-1">
          <p id={`${id}-t`} className="text-base font-semibold leading-snug">
            {t.zonaTitulo}
          </p>
          <p className="max-w-sm text-sm text-texto-2">{t.zonaTexto}</p>
        </div>
        <BotonKora type="button" disabled={pendiente} onClick={() => input.current?.click()}>
          {t.elegir}
        </BotonKora>
        <input ref={input} type="file" accept={ACEPTA} hidden onChange={alElegir} aria-labelledby={`${id}-t`} />
      </div>
      <MensajeError>{error}</MensajeError>
      <div className="flex flex-col gap-2">
        <p className="text-sm font-medium">{t.reconoceComo}</p>
        <ul className="flex flex-wrap gap-1.5">
          {CAMPOS.map((c) => (
            <li
              key={c}
              className={`rounded-full px-2.5 py-1 text-xs font-medium ${REQUERIDOS.includes(c) ? "bg-estado-accion-fondo text-estado-accion-texto" : "bg-superficie-2 text-texto-2 dark:bg-noche-3"}`}
            >
              {t.campos[c]}
            </li>
          ))}
        </ul>
      </div>
    </SeccionTarjeta>
  );
}

/** La plantilla: quien ya tiene su lista la sube directo en «Sube tu archivo». */
export function Ayuda() {
  const g = t.guiaVariantes;
  return (
    <SeccionTarjeta titulo={t.paso1.titulo} ayuda={t.paso1.ayuda}>
      <div className="flex items-center gap-3 rounded-xl border border-linea p-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-estado-ok-fondo text-estado-ok-texto">
          <Table2 className="size-5" strokeWidth={1.6} aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium leading-tight">{t.paso1.archivo}</p>
          <p className="text-xs text-texto-2">{t.paso1.detalle(CAMPOS.length)}</p>
        </div>
        <a href="/plantilla-productos.xlsx" download aria-label={t.plantilla} className={estiloBotonKora("primario")}>
          <Icon nombre="descargar" className="size-4" />
          {t.paso1.descargar}
        </a>
      </div>
      <ol className="flex flex-col gap-2.5">
        {t.paso1.pasos.map((p, i) => (
          <li key={p} className="flex items-start gap-3 text-sm">
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-superficie-2 text-xs font-semibold text-texto-2 dark:bg-noche-4">{i + 1}</span>
            <span className="pt-0.5">{p}</span>
          </li>
        ))}
      </ol>
      <details className="rounded-xl bg-superficie-2 p-3 dark:bg-noche-3">
        <summary className="cursor-pointer font-semibold">{g.titulo}</summary>
        <p className="mt-2 text-sm text-texto-2">{g.texto}</p>
        <div className="mt-3 overflow-hidden rounded-md border border-linea bg-superficie">
          <table className="w-full text-left text-sm">
            <thead className="bg-superficie-2">
              <tr>
                {g.encabezados.map((h) => (
                  <th key={h} className="px-3 py-1.5 font-medium">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {g.filas.map((fila) => (
                <tr key={fila.join("-")} className="border-t border-linea">
                  {fila.map((c, i) => (
                    <td key={`${c}-${i}`} className="px-3 py-1.5">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
      <details>
        <summary className="cursor-pointer text-sm font-medium">{t.ayudaTitulo}</summary>
        <dl className="mt-3 grid gap-x-4 gap-y-2 text-sm sm:grid-cols-[max-content_1fr]">
          {CAMPOS.map((campo) => (
            <div key={campo} className="contents">
              <dt className="font-medium">{t.campos[campo]}</dt>
              <dd className="text-texto-2">{t.columnas[campo]}</dd>
            </div>
          ))}
        </dl>
      </details>
    </SeccionTarjeta>
  );
}
