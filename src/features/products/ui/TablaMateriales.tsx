"use client";

import { useId } from "react";
import { Icon } from "@/components/ui/Icon";
import { costoDeMaterial, leerCantidad, leerDolares, type Centavos } from "@/domain/index";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { claveDeMaterial, type LineaDeReceta } from "../receta";
import type { Material } from "../repositorioMateriales";

const c = textos.productos.form.costoFicha;

/** La tabla de materiales en pantalla: material, cuánto se usa, lo que cuesta y quitar */
const FILA_MATERIAL = "grid grid-cols-[minmax(0,1fr)_6rem_4.5rem_2.75rem] items-center md:grid-cols-[minmax(0,1fr)_9rem_6rem_2.75rem]";
/** Celda de la tabla: sin borde propio, se marca al enfocar */
const CAMPO_MATERIAL = "h-12 w-full min-w-0 bg-transparent px-4 text-sm placeholder:text-texto-2/80 transition-colors hover:bg-hover-claro focus:bg-hover-claro focus:outline-none dark:hover:bg-noche-3 dark:focus:bg-noche-3";

/** Un material como se escribe: el nombre, cuánto se usa y, si es nuevo, su unidad y lo que cuesta cada una */
export type Ingrediente = { nombre: string; cantidad: string; unidad: string; precio: string };
export const INGREDIENTE_VACIO: Ingrediente = { nombre: "", cantidad: "", unidad: "", precio: "" };

const monto = (texto: string | undefined): Centavos | undefined => leerDolares(texto ?? "") ?? undefined;

export type LineaCalculada = {
  conocido: Material | undefined;
  unidad: string;
  precioUnidad: Centavos | undefined;
  cantidad: number | null;
  completa: boolean;
  costo: Centavos | undefined;
};

/** Cada material con lo que se sabe de él: si ya existe en Mis materiales, su unidad y su precio son los de allá */
export function calcularLineas(ingredientes: readonly Ingrediente[], conocidos: ReadonlyMap<string, Material>): LineaCalculada[] {
  return ingredientes.map((ing) => {
    const conocido = conocidos.get(claveDeMaterial(ing.nombre));
    const unidad = conocido ? conocido.unidad : ing.unidad.trim();
    const precioUnidad = conocido ? conocido.precio : monto(ing.precio);
    const cantidad = leerCantidad(ing.cantidad);
    return {
      conocido,
      unidad,
      precioUnidad,
      cantidad,
      completa: Boolean(ing.nombre.trim() && unidad && precioUnidad !== undefined && cantidad !== null),
      costo: precioUnidad !== undefined && cantidad !== null ? costoDeMaterial(precioUnidad, cantidad) : undefined,
    };
  });
}

/** Las líneas completas, listas para guardar en una receta */
export function lineasDeReceta(ingredientes: readonly Ingrediente[], lineas: readonly LineaCalculada[]): LineaDeReceta[] {
  return ingredientes.flatMap((ing, i) => {
    const l = lineas[i];
    return l.completa ? [{ nombre: ing.nombre.trim(), unidad: l.unidad, precio: l.precioUnidad!, cantidad: l.cantidad! }] : [];
  });
}

/** La tabla donde se escriben los materiales y cuánto se usa de cada uno; los que no existen piden su unidad y su precio. */
export function TablaMateriales({
  ingredientes,
  lineas,
  materiales,
  onCambio,
}: {
  ingredientes: readonly Ingrediente[];
  lineas: readonly LineaCalculada[];
  materiales: readonly Material[];
  onCambio: (ingredientes: Ingrediente[]) => void;
}) {
  const lista = useId();
  const cambiar = (i: number, cambio: Partial<Ingrediente>) => onCambio(ingredientes.map((x, j) => (j === i ? { ...x, ...cambio } : x)));
  return (
    <div className="overflow-hidden rounded-2xl border border-borde-campo">
      <datalist id={lista}>
        {materiales.map((m) => (
          <option key={m.id} value={m.nombre} />
        ))}
      </datalist>
      <div aria-hidden="true" className={`${FILA_MATERIAL} bg-hover-claro py-2 text-xs font-medium uppercase tracking-wide text-texto-2 dark:bg-noche-3`}>
        <span className="px-4">{c.tanda.material}</span>
        <span className="px-4">{c.tanda.cantidad}</span>
        <span className="px-2 text-right">{c.tanda.costoColumna}</span>
        <span />
      </div>
      {ingredientes.map((ing, i) => {
        const l = lineas[i];
        return (
          <div key={i} className="border-t border-borde-campo">
            <div className={FILA_MATERIAL}>
              <input aria-label={c.tanda.material} list={lista} autoComplete="off" placeholder={c.tanda.materialPlaceholder} value={ing.nombre} onChange={(ev) => cambiar(i, { nombre: ev.target.value })} className={CAMPO_MATERIAL} />
              <input aria-label={c.tanda.cantidad} autoComplete="off" placeholder={c.tanda.cantidadPlaceholder} value={ing.cantidad} onChange={(ev) => cambiar(i, { cantidad: ev.target.value })} className={`${CAMPO_MATERIAL} border-l border-borde-campo`} />
              <span className="px-2 text-right text-sm font-semibold tabular-nums">{l.costo !== undefined ? formatearDolares(l.costo) : ""}</span>
              <button
                type="button"
                aria-label={c.tanda.quitarMaterial(i + 1)}
                onClick={() => onCambio(ingredientes.length > 1 ? ingredientes.filter((_, j) => j !== i) : [INGREDIENTE_VACIO])}
                className="flex size-9 items-center justify-center justify-self-center rounded-full text-texto-2 transition-colors hover:bg-gris-100 dark:hover:bg-noche-4"
              >
                <Icon nombre="x" className="size-4" />
              </button>
            </div>
            {ing.nombre.trim() &&
              (l.conocido ? (
                <p className="px-4 pb-2 text-xs text-texto-2">{c.tanda.conocido(formatearDolares(l.conocido.precio), l.conocido.unidad)}</p>
              ) : (
                <div className="mx-2 mb-2 grid grid-cols-2 gap-2 rounded-[12px] bg-hover-claro p-2 dark:bg-noche-3">
                  <input aria-label={c.tanda.unidad} autoComplete="off" maxLength={20} placeholder={c.tanda.unidad + " (" + c.tanda.unidadPlaceholder + ")"} value={ing.unidad} onChange={(ev) => cambiar(i, { unidad: ev.target.value })} className={`${CAMPO_MATERIAL} rounded-full border border-borde-campo bg-superficie`} />
                  <input aria-label={c.tanda.precioUnidad} inputMode="decimal" autoComplete="off" placeholder={c.tanda.precioUnidad + " ($)"} value={ing.precio} onChange={(ev) => cambiar(i, { precio: ev.target.value })} className={`${CAMPO_MATERIAL} rounded-full border border-borde-campo bg-superficie`} />
                  <p className="col-span-2 px-1 text-xs text-texto-2">{c.tanda.nuevo}</p>
                </div>
              ))}
          </div>
        );
      })}
      <button
        type="button"
        onClick={() => onCambio([...ingredientes, INGREDIENTE_VACIO])}
        className="flex h-12 w-full items-center gap-2 border-t border-borde-campo px-4 text-sm font-medium text-primary transition-colors hover:bg-hover-claro dark:hover:bg-noche-3"
      >
        <Icon nombre="mas" className="size-4" />
        {c.tanda.agregar}
      </button>
    </div>
  );
}
