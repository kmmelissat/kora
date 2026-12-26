"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { Icon } from "@/components/ui/Icon";
import {
  costosPorUnidad,
  costoUnitario,
  leerDolares,
  MARGEN_POR_DEFECTO,
  porcentaje,
  precioSugerido,
  type Centavos,
  type DesgloseCosto,
  type MontosPorRubro,
} from "@/domain/index";
import { dolaresTexto, formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { claveDeMaterial, type Receta } from "../receta";
import type { Material } from "../repositorioMateriales";
import { estiloCampo, Campo, CampoDinero } from "./campos";
import { calcularLineas, INGREDIENTE_VACIO, lineasDeReceta, TablaMateriales, type Ingrediente } from "./TablaMateriales";

const t = textos.productos.form;
const c = t.costoFicha;

export const RUBROS_COSTO = ["compra", "envio", "importacion", "mano_obra", "otro"] as const;
export type RubroCosto = (typeof RUBROS_COSTO)[number];

type Modo = "unidad" | "total" | "tanda";

/** Un monto escrito: undefined si está vacío o no se entiende (no cuenta). */
const monto = (texto: string | undefined): Centavos | undefined => leerDolares(texto ?? "") ?? undefined;

/** Lo que había en un rubro por unidad, llevado a lo que costó la tanda entera (para volver a abrir una receta guardada) */
const porTanda = (porUnidad: string | undefined, rinde: number): string => {
  const unidad = monto(porUnidad);
  return unidad === undefined ? "" : dolaresTexto(unidad * rinde);
};

/**
 * La línea de costo de la ficha («¿Cuánto te costó?») y la ventana donde se responde con las palabras de cada caso:
 * lo que costó cada una, lo que se pagó en total, o lo que se usa en una tanda. Todo termina en el costo por unidad de
 * cada rubro, en los mismos campos ocultos que ya lee el servidor. Si es una tanda, además viaja su receta (los materiales
 * y cuánto se usa de cada uno) para que Mis materiales pueda actualizar el costo cuando cambie un precio.
 */
export function CostoDeLaFicha({
  valores,
  extras,
  unidades,
  precio,
  materiales = [],
  receta = null,
  modoInicial,
  onUsarPrecio,
  onCosto,
  onPreparo,
  conVariantes = false,
  onBase,
}: {
  /** Lo que ya traía el producto (al editar o repetir), por rubro y por unidad */
  valores: Record<string, string>;
  /** Los rubros además de la compra que se piden a este negocio */
  extras: readonly RubroCosto[];
  unidades: number;
  precio: Centavos | null;
  /** Los materiales que ya tiene el negocio, para elegirlos al contar una tanda */
  materiales?: readonly Material[];
  /** La receta que ya tenía el producto: si la trae, la ventana abre contando una tanda */
  receta?: Receta | null;
  /** Con qué forma de contar abre la ventana cuando no hay receta (quien prepara lo que vende empieza por la tanda) */
  modoInicial?: Modo;
  onUsarPrecio: (centavos: Centavos) => void;
  /** Avisa cuánto cuesta cada una (null si no hay costo), para pedir lo que depende de eso */
  onCosto?: (costo: Centavos | null) => void;
  /** Avisa si lo prepara (o lo compró), para cambiar lo que depende de eso (variantes, cantidad) */
  onPreparo?: (preparo: boolean) => void;
  /** Con variantes: es la receta base (lo que llevan todas), sin interruptor ni resumen de ganancia */
  conVariantes?: boolean;
  /** Avisa el costo de compra por unidad de la receta y cuántas salen cada vez */
  onBase?: (base: { compra: Centavos; rinde: number }) => void;
}) {
  const [modo, setModo] = useState<Modo>(receta ? "tanda" : (modoInicial ?? "unidad"));
  const preparo = modo === "tanda";
  useEffect(() => onPreparo?.(preparo), [preparo, onPreparo]);
  const [porUnidad, setPorUnidad] = useState<Record<string, string>>(() => Object.fromEntries(RUBROS_COSTO.map((k) => [k, valores[k] ?? ""])));
  const [enTotal, setEnTotal] = useState<Record<string, string>>({});
  const [rinde, setRinde] = useState(receta ? String(receta.rinde) : "");
  const [ingredientes, setIngredientes] = useState<Ingrediente[]>(() =>
    receta
      ? receta.lineas.map((l) => ({ nombre: l.nombre, cantidad: String(l.cantidad), unidad: l.unidad, precio: dolaresTexto(l.precio) }))
      : [INGREDIENTE_VACIO],
  );
  const [tiempo, setTiempo] = useState(() => (receta ? porTanda(valores.mano_obra, receta.rinde) : ""));
  const [otrosTanda, setOtrosTanda] = useState(() => (receta ? porTanda(valores.otro, receta.rinde) : ""));
  const [margen, setMargen] = useState(String(MARGEN_POR_DEFECTO));

  // Cada material de la tanda con lo que se sabe de él: si ya existe en Mis materiales, su unidad y su precio son los de allá
  const conocidos = useMemo(() => new Map(materiales.map((m) => [claveDeMaterial(m.nombre), m])), [materiales]);
  const lineas = useMemo(() => calcularLineas(ingredientes, conocidos), [ingredientes, conocidos]);
  const rindeTanda = Math.max(Math.floor(Number(rinde || unidades)) || 1, 1);

  const rubros: DesgloseCosto = useMemo(() => {
    const montosDe = (mapa: Record<string, string>): MontosPorRubro =>
      Object.fromEntries(RUBROS_COSTO.flatMap((k) => (monto(mapa[k]) === undefined ? [] : [[k, monto(mapa[k])]])));
    if (modo === "unidad") return costosPorUnidad({ modo, montos: montosDe(porUnidad) });
    if (modo === "total") return costosPorUnidad({ modo, montos: montosDe(enTotal), unidades });
    return costosPorUnidad({
      modo,
      rinde: rindeTanda,
      materiales: lineas.flatMap((l) => l.costo ?? []),
      tiempo: monto(tiempo),
      otros: monto(otrosTanda),
    });
  }, [modo, porUnidad, enTotal, lineas, tiempo, otrosTanda, unidades, rindeTanda]);

  // La receta que viaja al guardar: solo las líneas completas de una tanda
  const recetaAGuardar = useMemo(() => {
    if (modo !== "tanda") return null;
    const completas = lineasDeReceta(ingredientes, lineas);
    return completas.length ? JSON.stringify({ rinde: rindeTanda, lineas: completas }) : null;
  }, [modo, ingredientes, lineas, rindeTanda]);

  const compraBase = rubros.compra ?? 0;
  useEffect(() => onBase?.({ compra: compraBase, rinde: rindeTanda }), [compraBase, rindeTanda, onBase]);
  const costo = costoUnitario(rubros);
  useEffect(() => onCosto?.(costo), [costo, onCosto]);
  const ganancia = precio === null || costo === null ? null : precio - costo;
  const margenReal = ganancia !== null && precio ? porcentaje(ganancia, precio) : null;
  const sugerido = costo === null ? null : precioSugerido(costo, Number(margen.replace(",", ".")));

  const etiquetaDe = (k: RubroCosto) =>
    k === "compra"
      ? modo === "total"
        ? c.compraTotal
        : t.tarjetas.costoCompra
      : modo === "total"
        ? c.totalDe(t[k])
        : t[k];
  const campos = ["compra", ...extras] as const;
  const mapa = modo === "unidad" ? porUnidad : enTotal;
  const cambiar = (k: string, valor: string) => (modo === "unidad" ? setPorUnidad : setEnTotal)((a) => ({ ...a, [k]: valor }));

  const perdes = ganancia !== null && ganancia < 0;
  // El desglose del resumen: cada rubro con su monto por unidad, en el mismo orden siempre
  const desglose = RUBROS_COSTO.flatMap((k) => (rubros[k] === undefined ? [] : [{ k, monto: rubros[k] }]));
  const etiquetaRubro = (k: RubroCosto) => (k === "compra" ? (preparo ? c.resumen.materiales : t.compra) : t[k]);

  const interruptor = (
    <div role="radiogroup" aria-label={c.titulo} className="grid grid-cols-2 gap-1 rounded-[14px] bg-gris-100 p-1">
      {([false, true] as const).map((esPreparo) => (
        <label key={String(esPreparo)} className="cursor-pointer">
          <input
            type="radio"
            name="origen-del-costo"
            form="sin-formulario"
            checked={preparo === esPreparo}
            onChange={() => setModo(esPreparo ? "tanda" : "unidad")}
            className="peer sr-only"
          />
          <span className="flex min-h-11 items-center justify-center rounded-[10px] border border-transparent px-2 text-center text-sm font-medium leading-tight text-texto-2 transition-colors peer-checked:border-linea peer-checked:bg-superficie peer-checked:text-teal-oscuro peer-checked:shadow-xs peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-oscuro">
            {esPreparo ? c.origen.preparo : c.origen.compre}
          </span>
        </label>
      ))}
    </div>
  );

  const comoPague = (
    <div className="flex flex-col gap-4">
      <div role="radiogroup" aria-label={c.origen.compre} className="flex flex-wrap gap-2">
        {(["unidad", "total"] as const).map((m) => (
          <label key={m} className="cursor-pointer">
            <input type="radio" name="forma-de-pago" form="sin-formulario" checked={modo === m} onChange={() => setModo(m)} className="peer sr-only" />
            <span className="flex min-h-9 items-center rounded-full border border-linea px-3 text-sm font-medium text-texto-2 transition-colors peer-checked:border-teal-oscuro peer-checked:bg-hover-claro peer-checked:text-teal-oscuro peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-oscuro">
              {c.modos[m].corto}
            </span>
          </label>
        ))}
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {campos.map((k) => (
          <CampoDinero key={k} etiqueta={etiquetaDe(k)} value={mapa[k] ?? ""} onChange={(ev) => cambiar(k, ev.target.value)} />
        ))}
      </div>
      <p className="text-sm text-texto-2" aria-live="polite">
        {modo === "total" ? c.modos.total.ayuda(unidades) : c.compra.ayudaGastos}
      </p>
    </div>
  );

  const receta_ = (
    <div className="flex flex-col gap-4">
      <label className="flex flex-wrap items-center gap-3 text-sm font-medium">
        {c.tanda.rindeEnLinea}
        <span className="w-24">
          <input
            inputMode="numeric"
            value={rinde}
            placeholder={String(unidades)}
            onChange={(ev) => setRinde(ev.target.value.replace(/\D/g, ""))}
            className={`${estiloCampo} text-center`}
          />
        </span>
        {c.tanda.rindeUnidad}
      </label>

      <TablaMateriales ingredientes={ingredientes} lineas={lineas} materiales={materiales} onCambio={setIngredientes} />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CampoDinero etiqueta={c.tanda.tiempoCorto} value={tiempo} onChange={(ev) => setTiempo(ev.target.value)} />
        <CampoDinero etiqueta={c.tanda.otrosCorto} value={otrosTanda} onChange={(ev) => setOtrosTanda(ev.target.value)} />
      </div>
      <p className="text-sm text-texto-2">
        {c.tanda.cambioDePrecio}{" "}
        <Link href="/productos/materiales" target="_blank" className="font-medium text-teal underline">
          {c.tanda.misMateriales}
        </Link>
      </p>
    </div>
  );

  return (
    <>
      {RUBROS_COSTO.map((k) => (
        <input key={k} type="hidden" name={k} value={rubros[k] === undefined ? "" : dolaresTexto(rubros[k])} />
      ))}
      {recetaAGuardar && <input type="hidden" name="receta" value={recetaAGuardar} />}

      {/* Sin `name` y fuera del formulario: solo ayudan a calcular, lo que se guarda son los campos ocultos de arriba */}
      <Card className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">{conVariantes ? c.recetaBase : c.pregunta}</h2>
        {!conVariantes && interruptor}
        {preparo ? receta_ : comoPague}
      </Card>

      {!conVariantes && (
      <Card tono={perdes ? "error" : costo === null ? "neutra" : "aviso"} aria-live="polite" className="flex flex-col gap-4">
        <h2 className="text-base font-semibold">{c.resumen.titulo}</h2>
        {costo === null ? (
          <p className="text-sm text-texto-2">{preparo ? c.tanda.sinCosto : t.resumenSinCosto}</p>
        ) : (
          <>
            <dl className="flex flex-col gap-1 text-sm">
              {desglose.map(({ k, monto: m }) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-texto-2">{etiquetaRubro(k)}</dt>
                  <dd className="tabular-nums">{formatearDolares(m!)}</dd>
                </div>
              ))}
              <div className="flex justify-between gap-3 border-t border-linea pt-2 font-semibold">
                <dt>{t.costoUnidad}</dt>
                <dd className="tabular-nums">{formatearDolares(costo)}</dd>
              </div>
            </dl>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-[12px] border border-linea bg-superficie p-2">
                <span className="block text-xs text-texto-2">{c.resumen.precio}</span>
                <strong className="text-base tabular-nums">{precio === null ? "—" : formatearDolares(precio)}</strong>
              </div>
              <div className="rounded-[12px] border border-linea bg-superficie p-2">
                <span className="block text-xs text-texto-2">{perdes ? c.resumen.pierdes : c.resumen.ganas}</span>
                <strong className="text-base tabular-nums">{ganancia === null ? "—" : formatearDolares(Math.abs(ganancia))}</strong>
              </div>
              <div className="rounded-[12px] border border-linea bg-superficie p-2">
                <span className="block text-xs text-texto-2">{t.margenReal}</span>
                <strong className="text-base tabular-nums">{margenReal === null ? "—" : `${margenReal} %`}</strong>
              </div>
            </div>
          </>
        )}
        {sugerido !== null && (
          <div className="flex flex-col gap-3 rounded-[12px] border border-linea bg-superficie p-3 sm:flex-row sm:flex-wrap sm:items-end">
            {/* Sin name: el margen es solo para calcular, no se guarda */}
            <div className="sm:w-40">
              <Campo etiqueta={t.margen} inputMode="decimal" value={margen} onChange={(ev) => setMargen(ev.target.value)} />
            </div>
            <p className="min-h-12 min-w-0 flex-1 content-center text-sm" aria-live="polite">
              {t.precioSugerido}: <strong className="text-base">{formatearDolares(sugerido)}</strong>
            </p>
            <BotonKora type="button" variante="secundario" onClick={() => onUsarPrecio(sugerido)}>
              <Icon nombre="check" className="size-4" />
              {t.usarPrecio}
            </BotonKora>
          </div>
        )}
      </Card>
      )}
    </>
  );
}
