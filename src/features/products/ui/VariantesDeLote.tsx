"use client";

import Image from "next/image";
import { Icon } from "@/components/ui/Icon";
import { CAMPO } from "@/components/ui/camposKora";
import { urlFoto } from "@/lib/fotos";
import { textos } from "@/lib/textos";
import { MAX_SKU } from "../fichaVenta";
import { MAX_ETIQUETA_VARIANTE } from "../limites";
import type { FilaDeLote } from "../variantesDeLote";

const t = textos.productos.lote.variantes;

/** Un número con su etiqueta solo para lectores de pantalla (arriba la tabla ya dice qué es cada columna). */
function Celda({ etiqueta, children, className = "" }: { etiqueta: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <span className="text-xs font-semibold text-texto-2 sm:sr-only">{etiqueta}</span>
      {children}
    </label>
  );
}

/**
 * Las variantes que Kori vio en una foto, en una tabla: cada fila es un producto hermano con su precio, sus unidades, lo que
 * costó (si cada uno costó distinto) y su código propio. Lo que se deja vacío usa lo de «Para todos a la vez».
 */
export function VariantesDeLote({
  ruta,
  filas,
  conCosto,
  placeholderPrecio,
  placeholderUnidades,
  onCambio,
}: {
  ruta: string;
  filas: FilaDeLote[];
  conCosto: boolean;
  placeholderPrecio: string;
  placeholderUnidades: string;
  onCambio: (filas: FilaDeLote[]) => void;
}) {
  const poner = (k: number, cambio: Partial<FilaDeLote>) => onCambio(filas.map((f, i) => (i === k ? { ...f, ...cambio } : f)));
  const columnas = conCosto
    ? "sm:grid-cols-[2.5rem_minmax(0,1.6fr)_minmax(0,1fr)_4.5rem_minmax(0,1fr)_minmax(0,1fr)_2rem]"
    : "sm:grid-cols-[2.5rem_minmax(0,1.6fr)_minmax(0,1fr)_4.5rem_minmax(0,1fr)_2rem]";
  return (
    <div className="overflow-hidden rounded-xl border border-linea">
      <div className={`hidden gap-2 bg-superficie-2 px-3 py-2 text-xs font-semibold text-texto-2 sm:grid ${columnas}`}>
        <span />
        <span>{t.variante}</span>
        <span>{t.precio}</span>
        <span>{t.unidades}</span>
        {conCosto && <span>{t.costo}</span>}
        <span>{t.codigo}</span>
        <span />
      </div>
      <ul>
        {filas.map((f, k) => (
          <li key={f.etiqueta} className={`relative grid items-end gap-2 border-t border-linea px-3 py-2 first:border-t-0 sm:items-center ${conCosto ? "grid-cols-2" : "grid-cols-3"} ${columnas}`}>
            <Image src={urlFoto(ruta)} alt="" width={64} height={64} className="hidden size-9 rounded-lg border border-linea object-cover sm:block" />
            <Celda etiqueta={t.variante} className={`${conCosto ? "col-span-2" : "col-span-3"} sm:col-span-1`}>
              <input
                className={`${CAMPO} h-9 max-sm:pr-10`}
                maxLength={MAX_ETIQUETA_VARIANTE}
                value={f.etiqueta}
                onChange={(ev) => poner(k, { etiqueta: ev.target.value })}
              />
            </Celda>
            <Celda etiqueta={t.precio}>
              <span className="relative block">
                <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-texto-2">
                  $
                </span>
                <input
                  className={`${CAMPO} h-9 pl-6 tabular-nums`}
                  inputMode="decimal"
                  autoComplete="off"
                  placeholder={placeholderPrecio}
                  value={f.precio}
                  onChange={(ev) => poner(k, { precio: ev.target.value.replace(/[^\d.,]/g, "") })}
                />
              </span>
            </Celda>
            <Celda etiqueta={t.unidades}>
              <input
                className={`${CAMPO} h-9`}
                inputMode="numeric"
                placeholder={placeholderUnidades}
                value={f.cantidad}
                onChange={(ev) => poner(k, { cantidad: ev.target.value.replace(/\D/g, "") })}
              />
            </Celda>
            {conCosto && (
              <Celda etiqueta={t.costo}>
                <span className="relative block">
                  <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-texto-2">
                    $
                  </span>
                  <input
                    className={`${CAMPO} h-9 pl-6 tabular-nums`}
                    inputMode="decimal"
                    autoComplete="off"
                    value={f.compra}
                    onChange={(ev) => poner(k, { compra: ev.target.value.replace(/[^\d.,]/g, "") })}
                  />
                </span>
              </Celda>
            )}
            <Celda etiqueta={t.codigo}>
              <input className={`${CAMPO} h-9`} maxLength={MAX_SKU} value={f.sku} onChange={(ev) => poner(k, { sku: ev.target.value })} />
            </Celda>
            <button
              type="button"
              aria-label={t.quitarFila(f.etiqueta)}
              onClick={() => onCambio(filas.filter((_, i) => i !== k))}
              className="absolute right-3.5 top-[1.6rem] flex size-8 shrink-0 items-center justify-center rounded-full text-texto-2 hover:bg-superficie-2 active:bg-superficie-3 sm:static sm:self-center sm:justify-self-end"
            >
              <Icon nombre="x" className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
