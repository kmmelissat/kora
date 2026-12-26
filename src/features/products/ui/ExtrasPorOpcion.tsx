"use client";

import { useEffect, useMemo, useRef } from "react";
import { costoDeOpcion, type Centavos } from "@/domain/index";
import { dolaresTexto, formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { claveDeMaterial, type LineaDeReceta } from "../receta";
import type { Material } from "../repositorioMateriales";
import { calcularLineas, INGREDIENTE_VACIO, lineasDeReceta, TablaMateriales, type Ingrediente } from "./TablaMateriales";

const t = textos.productos.form.extras;

/** Lo que lleva de más cada opción (la fresa, el chocolate…), como se escribe: por etiqueta de la opción */
export type ExtrasEscritos = Record<string, Ingrediente[]>;

/**
 * Lo que lleva de más cada opción de lo que se prepara. La receta base (arriba) es lo que llevan todas; aquí cada opción suma lo
 * suyo, y su costo de compra sale de la base más esos materiales. Avisa el costo de cada una y viaja como JSON con las líneas.
 */
export function ExtrasPorOpcion({
  etiquetas,
  materiales,
  extras,
  base,
  onExtras,
  onCompras,
}: {
  etiquetas: readonly string[];
  materiales: readonly Material[];
  extras: ExtrasEscritos;
  /** El costo de compra de la receta base por unidad, y cuántas salen cada vez */
  base: { compra: Centavos; rinde: number };
  onExtras: (e: ExtrasEscritos) => void;
  /** El costo de compra de cada opción (texto en dólares), para ponerlo en la tabla */
  onCompras: (compras: Record<string, string>) => void;
}) {
  const conocidos = useMemo(() => new Map(materiales.map((m) => [claveDeMaterial(m.nombre), m])), [materiales]);
  const calculadas = useMemo(
    () =>
      etiquetas.map((et) => {
        const ingredientes = extras[et] ?? [INGREDIENTE_VACIO];
        const lineas = calcularLineas(ingredientes, conocidos);
        return { et, ingredientes, lineas, compra: costoDeOpcion(base.compra, lineas.flatMap((l) => (l.completa ? [{ precio: l.precioUnidad!, cantidad: l.cantidad! }] : [])), base.rinde) };
      }),
    [etiquetas, extras, conocidos, base],
  );

  const compras = useMemo(() => Object.fromEntries(calculadas.map((c) => [c.et, dolaresTexto(c.compra)])), [calculadas]);
  const aviso = useRef("");
  useEffect(() => {
    const clave = JSON.stringify(compras);
    if (clave === aviso.current) return;
    aviso.current = clave;
    onCompras(compras);
  }, [compras, onCompras]);

  const aGuardar: Record<string, LineaDeReceta[]> = Object.fromEntries(
    calculadas.flatMap((c) => {
      const lineas = lineasDeReceta(c.ingredientes, c.lineas);
      return lineas.length ? [[c.et, lineas]] : [];
    }),
  );

  return (
    <div className="flex flex-col gap-4">
      <input type="hidden" name="recetasExtras" value={JSON.stringify(aGuardar)} />
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold">{t.titulo}</h2>
        <p className="text-sm text-texto-2">{t.ayuda}</p>
      </div>
      {calculadas.map((c) => (
        <div key={c.et} className="flex flex-col gap-2">
          <p className="flex flex-wrap items-baseline justify-between gap-2 text-sm">
            <strong>{c.et}</strong>
            <span className="text-texto-2">
              {t.costo} <strong className="text-texto tabular-nums">{formatearDolares(c.compra)}</strong>
            </span>
          </p>
          <TablaMateriales ingredientes={c.ingredientes} lineas={c.lineas} materiales={materiales} onCambio={(nuevos) => onExtras({ ...extras, [c.et]: nuevos })} />
        </div>
      ))}
    </div>
  );
}

