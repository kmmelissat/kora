"use client";

import { SeccionFicha } from "./SeccionFicha";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import {
  costosPorUnidad,
  costoUnitario,
  leerDolares,
  consejosDeGanancia,
  lecturaDeGanancia,
  MARGEN_POR_DEFECTO,
  MARGEN_SANO,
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
import { Segmentado } from "@/components/ui/Segmentado";
import { estiloCampo, CampoDinero } from "./campos";
import { ConsejosKori } from "./ConsejosKori";
import { TarjetaKori } from "./TarjetaKori";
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
 * La línea de costo de la ficha («Costo») y la ventana donde se responde con las palabras de cada caso:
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
  ranuraGanancia = null,
  proveedor = null,
  plana = false,
  className = "",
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
  /** Dónde mostrar el resumen de ganancia para tenerlo a la vista (la columna derecha). Sin esto, queda debajo del costo */
  ranuraGanancia?: HTMLElement | null;
  /** El campo «Proveedor»: va con lo que compró, no cuando lo prepara */
  proveedor?: React.ReactNode;
  /** Va dentro de otra tarjeta (Precio y costo): sin tarjeta propia */
  plana?: boolean;
  className?: string;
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
  // Envío, importación y otros gastos vienen plegados: se abren solos si ya hay algo escrito
  const [masGastos, setMasGastos] = useState(() => extras.some((k) => (valores[k] ?? "").trim() !== ""));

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
  const mapa = modo === "unidad" ? porUnidad : enTotal;
  const cambiar = (k: string, valor: string) => (modo === "unidad" ? setPorUnidad : setEnTotal)((a) => ({ ...a, [k]: valor }));

  const perdes = ganancia !== null && ganancia < 0;
  const lectura = lecturaDeGanancia(precio, costo);
  const brillo = lectura.tipo === "vacio" ? "piensa" : lectura.tipo;
  // Los gastos que este negocio suele anotar y están vacíos: quien los pagó y no los puso se está viendo más ganancia de la real
  const sinAnotar = preparo ? [] : (["envio", "importacion"] as const).filter((k) => extras.includes(k) && rubros[k] === undefined);
  const consejos = consejosDeGanancia({ precio, costo, unidades, gastosSinAnotar: sinAnotar });
  const l = c.resumen.lectura;
  const frase =
    lectura.tipo === "vacio"
      ? l.vacio
      : lectura.tipo === "pierde"
        ? l.pierde(formatearDolares(lectura.perdida), lectura.sugerido === null ? null : formatearDolares(lectura.sugerido), MARGEN_SANO)
        : lectura.tipo === "poco"
          ? l.poco(formatearDolares(lectura.ganancia), lectura.margen, lectura.sugerido === null ? null : formatearDolares(lectura.sugerido), MARGEN_SANO)
          : l.bien(formatearDolares(lectura.ganancia), lectura.margen);

  const interruptor = (
    <Segmentado
      ancho
      etiqueta={c.titulo}
      name="origen-del-costo"
      valor={preparo ? "preparo" : "compre"}
      opciones={[
        { valor: "compre", etiqueta: c.origen.compre },
        { valor: "preparo", etiqueta: c.origen.preparo },
      ]}
      alCambiar={(v) => setModo(v === "preparo" ? "tanda" : "unidad")}
    />
  );

  const comoPague = (
    <div className="flex flex-col gap-4">
      <Segmentado
        etiqueta={c.origen.compre}
        name="forma-de-pago"
        valor={modo === "total" ? "total" : "unidad"}
        opciones={[
          { valor: "unidad", etiqueta: c.modos.unidad.corto },
          { valor: "total", etiqueta: c.modos.total.corto },
        ]}
        alCambiar={setModo}
      />
      {/* Lo principal en una fila: cuánto costó y a quién se le compró */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <CampoDinero etiqueta={etiquetaDe("compra")} value={mapa.compra ?? ""} onChange={(ev) => cambiar("compra", ev.target.value)} />
        {proveedor}
      </div>
      {extras.length > 0 && (
        <div className="flex flex-col gap-3">
          <button
            type="button"
            aria-expanded={masGastos}
            onClick={() => setMasGastos((a) => !a)}
            className="flex w-fit items-center gap-1.5 rounded-md text-sm font-semibold text-primary hover:underline"
          >
            <Icon nombre={masGastos ? "menos" : "mas"} className="size-4" />
            {c.compra.masGastos}
          </button>
          {masGastos && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {extras.map((k) => (
                  <CampoDinero key={k} etiqueta={etiquetaDe(k)} value={mapa[k] ?? ""} onChange={(ev) => cambiar(k, ev.target.value)} />
                ))}
              </div>
              <p className="text-sm text-texto-2" aria-live="polite">
                {modo === "total" ? c.modos.total.ayuda(unidades) : c.compra.ayudaGastos}
              </p>
            </>
          )}
        </div>
      )}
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

  const enRanura = (nodo: React.ReactElement) => (ranuraGanancia ? createPortal(nodo, ranuraGanancia) : nodo);

  // Con variantes y comprado: lo que costó cada una va en su fila y lo compartido en «Más costos». Aquí solo se elige de dónde viene,
  // para que nunca se quede "preparándolo" sin poder decir que lo compró.
  if (conVariantes && !preparo) {
    return (
      <SeccionFicha titulo={c.pregunta} abrir plana={plana} className={className}>
        {interruptor}
        {proveedor}
      </SeccionFicha>
    );
  }

  // El precio que sugiere el margen va con el costo (a la izquierda): la ganancia fija a la derecha queda corta y siempre cabe
  const sugeridoBloque =
    !conVariantes && costo !== null && sugerido !== null ? (
        // Una sola franja: el margen que quieres, el precio que sale y el botón para usarlo
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl bg-superficie-2 px-3 py-2.5">
          {/* Sin name: el margen es solo para calcular, no se guarda */}
          <label className="flex items-center gap-2 whitespace-nowrap text-sm font-medium">
            {t.margen}
            <input
              inputMode="decimal"
              value={margen}
              onChange={(ev) => setMargen(ev.target.value)}
              className={`${estiloCampo} h-9! w-20! shrink-0 text-center`}
            />
          </label>
          <p className="min-w-0 text-sm" aria-live="polite">
            {t.precioSugerido}: <strong className="text-base">{formatearDolares(sugerido)}</strong>
          </p>
          <Button type="button" tamano="chico" variante="secundario" onClick={() => onUsarPrecio(sugerido)} className="sm:ml-auto">
            <Icon nombre="check" className="size-4" />
            {t.usarPrecio}
          </Button>
        </div>
    ) : null;

  return (
    <>
      {RUBROS_COSTO.map((k) => (
        <input key={k} type="hidden" name={k} value={rubros[k] === undefined ? "" : dolaresTexto(rubros[k])} />
      ))}
      {recetaAGuardar && <input type="hidden" name="receta" value={recetaAGuardar} />}

      {/* Sin `name` y fuera del formulario: solo ayudan a calcular, lo que se guarda son los campos ocultos de arriba */}
      {/* En el celular se pliega y dice en una línea cómo va; abierta si ya cuenta una receta */}
      <SeccionFicha
        titulo={conVariantes ? c.recetaBase : c.pregunta}
        ayuda={costo === null && !conVariantes ? (preparo ? c.tanda.sinCosto : t.resumenSinCosto) : undefined}
        resumen={costo === null ? textos.productos.form.bloques.resumen.sinCosto : textos.productos.form.bloques.resumen.costoUnidad(formatearDolares(costo))}
        abrir={preparo}
        plana={plana}
        className={className}
      >
        {interruptor}
        {preparo ? receta_ : comoPague}
        {sugeridoBloque}
      </SeccionFicha>

      {/* En la columna fija, desde el inicio (vacía hasta que haya costo); en el celular, solo cuando ya hay costo */}
      {!conVariantes && (costo !== null || ranuraGanancia) && enRanura(
        <>
          {/* Una sola tarjeta: lo que queda por cada una, grande, con su barra de margen y, debajo, lo que Kori notó. Sin datos, solo pide lo que falta */}
          <TarjetaKori frase={ganancia === null ? frase : undefined} pose={lectura.tipo === "vacio" ? "saluda" : lectura.tipo === "bien" ? "thumbsup" : "celular"} brillo={brillo}>
            {ganancia !== null && (
              <div className="flex flex-col gap-2">
                <p className="text-sm text-texto-2">
                  {perdes ? c.resumen.pierdes : c.resumen.ganas} {c.resumen.porCadaUna}
                </p>
                <p className={`text-5xl font-extrabold leading-none tracking-tight tabular-nums ${perdes ? "text-estado-error-texto" : "kori-numero"}`}>
                  {formatearDolares(Math.abs(ganancia))}
                </p>
                <div aria-hidden="true" className="mt-1 h-2 overflow-hidden rounded-full bg-superficie-3">
                  <div
                    className="kori-barra h-full rounded-full transition-[width] duration-500 ease-out"
                    style={{ width: `${margenReal === null || perdes ? 0 : Math.min(margenReal, 100)}%` }}
                  />
                </div>
                <span className={`mt-1 inline-flex w-fit rounded-full border px-3 py-1 text-sm font-semibold tabular-nums ${perdes ? "border-estado-error-texto/40 text-estado-error-texto" : "border-linea-fuerte"}`}>
                  {margenReal === null ? "—" : c.resumen.deMargen(margenReal)}
                </span>
              </div>
            )}
            {/* Lo que Kori notó, en la misma tarjeta: texto corto, sin íconos */}
            <ConsejosKori consejos={consejos} etiquetaRubro={(k) => t[k as RubroCosto]} onUsarPrecio={onUsarPrecio} />
          </TarjetaKori>
        </>,
      )}
    </>
  );
}
