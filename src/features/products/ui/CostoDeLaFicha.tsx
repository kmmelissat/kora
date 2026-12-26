"use client";

import Link from "next/link";
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Card, estiloCard } from "@/components/ui/Card";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Icon } from "@/components/ui/Icon";
import { Ventana } from "@/components/ui/Ventana";
import {
  costoDeMaterial,
  costosPorUnidad,
  costoUnitario,
  leerCantidad,
  leerDolares,
  MARGEN_POR_DEFECTO,
  porcentaje,
  precioSugerido,
  type Actividad,
  type Centavos,
  type DesgloseCosto,
  type MontosPorRubro,
} from "@/domain/index";
import { dolaresTexto, formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { claveDeMaterial, type Receta } from "../receta";
import type { Material } from "../repositorioMateriales";
import { estiloCampo, Campo, CampoDinero } from "./campos";

const t = textos.productos.form;
const c = t.costoFicha;

export const RUBROS_COSTO = ["compra", "envio", "importacion", "mano_obra", "otro"] as const;
export type RubroCosto = (typeof RUBROS_COSTO)[number];

type Modo = "unidad" | "total" | "tanda";

/** La tabla de materiales de la receta en pantalla: material, cuánto se usa, lo que cuesta y quitar */
const FILA_MATERIAL = "grid grid-cols-[minmax(0,1fr)_6rem_4.5rem_2.25rem] items-center gap-2 md:grid-cols-[minmax(0,1fr)_8rem_5.5rem_2.25rem]";
const CAMPO_MATERIAL = "h-11 w-full rounded-full border border-linea bg-superficie px-4 text-sm placeholder:text-texto-2/60 focus:border-primary focus:outline-none";
/** Un material de la tanda, como se escribe: el nombre, cuánto se usa y, si es nuevo, su unidad y lo que cuesta cada una */
type Ingrediente = { nombre: string; cantidad: string; unidad: string; precio: string };
const INGREDIENTE_VACIO: Ingrediente = { nombre: "", cantidad: "", unidad: "", precio: "" };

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
  actividad,
  materiales = [],
  receta = null,
  modoInicial,
  enLinea = false,
  onUsarPrecio,
  onCosto,
}: {
  /** Lo que ya traía el producto (al editar o repetir), por rubro y por unidad */
  valores: Record<string, string>;
  /** Los rubros además de la compra que se piden a este negocio */
  extras: readonly RubroCosto[];
  unidades: number;
  precio: Centavos | null;
  actividad: Actividad;
  /** Los materiales que ya tiene el negocio, para elegirlos al contar una tanda */
  materiales?: readonly Material[];
  /** La receta que ya tenía el producto: si la trae, la ventana abre contando una tanda */
  receta?: Receta | null;
  /** Con qué forma de contar abre la ventana cuando no hay receta (quien prepara lo que vende empieza por la tanda) */
  modoInicial?: Modo;
  /** Sin ventana: la tanda se cuenta en la pantalla, como una tarjeta de receta (quien prepara lo que vende) */
  enLinea?: boolean;
  onUsarPrecio: (centavos: Centavos) => void;
  /** Avisa cuánto cuesta cada una (null si no hay costo), para pedir lo que depende de eso */
  onCosto?: (costo: Centavos | null) => void;
}) {
  const ventana = useRef<HTMLDialogElement>(null);
  const listaMateriales = useId();
  const [modo, setModo] = useState<Modo>(receta ? "tanda" : (modoInicial ?? "unidad"));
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
  const lineas = useMemo(
    () =>
      ingredientes.map((ing) => {
        const conocido = conocidos.get(claveDeMaterial(ing.nombre));
        const unidad = conocido ? conocido.unidad : ing.unidad.trim();
        const precioUnidad = conocido ? conocido.precio : monto(ing.precio);
        const cantidad = leerCantidad(ing.cantidad);
        const completa = Boolean(ing.nombre.trim() && unidad && precioUnidad !== undefined && cantidad !== null);
        return {
          conocido,
          unidad,
          precioUnidad,
          cantidad,
          completa,
          costo: precioUnidad !== undefined && cantidad !== null ? costoDeMaterial(precioUnidad, cantidad) : undefined,
        };
      }),
    [ingredientes, conocidos],
  );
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
    const completas = ingredientes.flatMap((ing, i) => {
      const l = lineas[i];
      return l.completa ? [{ nombre: ing.nombre.trim(), unidad: l.unidad, precio: l.precioUnidad!, cantidad: l.cantidad! }] : [];
    });
    return completas.length ? JSON.stringify({ rinde: rindeTanda, lineas: completas }) : null;
  }, [modo, ingredientes, lineas, rindeTanda]);

  const costo = costoUnitario(rubros);
  useEffect(() => onCosto?.(costo), [costo, onCosto]);
  const ganancia = precio === null || costo === null ? null : precio - costo;
  const margenReal = ganancia !== null && precio ? porcentaje(ganancia, precio) : null;
  const sugerido = costo === null ? null : precioSugerido(costo, Number(margen.replace(",", ".")));

  const produce = actividad === "produzco";
  const etiquetaDe = (k: RubroCosto) =>
    k === "compra"
      ? modo === "total"
        ? produce ? c.materialesTotal : c.compraTotal
        : produce ? t.tarjetas.costoMateriales : t.tarjetas.costoCompra
      : modo === "total"
        ? c.totalDe(t[k])
        : t[k];
  const campos = ["compra", ...extras] as const;
  const mapa = modo === "unidad" ? porUnidad : enTotal;
  const cambiar = (k: string, valor: string) => (modo === "unidad" ? setPorUnidad : setEnTotal)((a) => ({ ...a, [k]: valor }));
  const cambiarIngrediente = (i: number, cambio: Partial<Ingrediente>) => setIngredientes((l) => l.map((x, j) => (j === i ? { ...x, ...cambio } : x)));

  const quitar = () => {
    setPorUnidad({});
    setEnTotal({});
    setIngredientes([INGREDIENTE_VACIO]);
    setRinde("");
    setTiempo("");
    setOtrosTanda("");
    setModo("unidad");
  };
  // Enter en un campo de la ventana no manda el formulario: cierra la ventana
  const alTeclear = (ev: KeyboardEvent) => {
    if (ev.key === "Enter" && (ev.target as HTMLElement).tagName === "INPUT") {
      ev.preventDefault();
      ev.stopPropagation();
      ventana.current?.close();
    }
  };

  const abrir = () => ventana.current?.showModal();
  const perdes = ganancia !== null && ganancia < 0;
  const textoGanancia =
    costo === null
      ? null
      : ganancia === null
        ? c.costoSolo(formatearDolares(costo))
        : perdes
          ? c.pierdes(formatearDolares(costo), formatearDolares(-ganancia))
          : c.ganas(formatearDolares(costo), formatearDolares(ganancia), margenReal);

  const cuerpo = (
    <>
        {/* Sin `name` y fuera del formulario: solo ayudan a calcular, lo que se guarda son los campos ocultos de arriba */}
        <div className="flex flex-col gap-4" onKeyDown={alTeclear}>
          {!enLinea && (
          <div className="flex flex-col gap-2">
            <div role="radiogroup" aria-label={c.titulo} className="grid grid-cols-3 gap-1 rounded-[14px] bg-gris-100 p-1">
              {(["unidad", "total", "tanda"] as const).map((m) => (
                <label key={m} className="cursor-pointer">
                  <input type="radio" name="modo-de-costo" form="sin-formulario" value={m} checked={modo === m} onChange={() => setModo(m)} className="peer sr-only" />
                  <span className="flex min-h-11 items-center justify-center rounded-[10px] border border-transparent px-2 text-center text-sm font-medium leading-tight text-texto-2 transition-colors peer-checked:border-linea peer-checked:bg-superficie peer-checked:text-teal-oscuro peer-checked:shadow-xs peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-oscuro">
                    {c.modos[m].corto}
                  </span>
                </label>
              ))}
            </div>
            <p className="text-sm text-texto-2" aria-live="polite">
              {modo === "total" ? c.modos.total.ayuda(unidades) : c.modos[modo].ayuda}
            </p>
          </div>
          )}

          {modo !== "tanda" ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {campos.map((k) => (
                <CampoDinero key={k} etiqueta={etiquetaDe(k)} value={mapa[k] ?? ""} onChange={(ev) => cambiar(k, ev.target.value)} />
              ))}
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {enLinea ? (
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
              ) : (
                <div className="w-48">
                  <Campo etiqueta={c.tanda.rinde} inputMode="numeric" value={rinde} placeholder={String(unidades)} onChange={(ev) => setRinde(ev.target.value.replace(/\D/g, ""))} />
                </div>
              )}

              <fieldset className="flex flex-col gap-3">
                <legend className="mb-1 text-sm font-medium">{c.tanda.materiales}</legend>
                <datalist id={listaMateriales}>
                  {materiales.map((m) => (
                    <option key={m.id} value={m.nombre} />
                  ))}
                </datalist>
                {enLinea ? (
                  <div className="flex flex-col">
                    <div aria-hidden="true" className={`${FILA_MATERIAL} px-1 pb-2 text-xs font-medium uppercase tracking-wide text-texto-2`}>
                      <span>{c.tanda.material}</span>
                      <span>{c.tanda.cantidad}</span>
                      <span className="text-right">{c.tanda.costoColumna}</span>
                      <span />
                    </div>
                    {ingredientes.map((ing, i) => {
                      const l = lineas[i];
                      return (
                        <div key={i} className="border-t border-linea py-2">
                          <div className={FILA_MATERIAL}>
                            <input
                              aria-label={c.tanda.material}
                              list={listaMateriales}
                              autoComplete="off"
                              placeholder={c.tanda.materialPlaceholder}
                              value={ing.nombre}
                              onChange={(ev) => cambiarIngrediente(i, { nombre: ev.target.value })}
                              className={CAMPO_MATERIAL}
                            />
                            <input
                              aria-label={c.tanda.cantidad}
                              autoComplete="off"
                              placeholder={c.tanda.cantidadPlaceholder}
                              value={ing.cantidad}
                              onChange={(ev) => cambiarIngrediente(i, { cantidad: ev.target.value })}
                              className={CAMPO_MATERIAL}
                            />
                            <span className="text-right text-sm font-semibold tabular-nums">{l.costo !== undefined ? formatearDolares(l.costo) : "–"}</span>
                            <button
                              type="button"
                              aria-label={c.tanda.quitarMaterial(i + 1)}
                              onClick={() => setIngredientes((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [INGREDIENTE_VACIO]))}
                              className="flex size-9 items-center justify-center justify-self-end rounded-full text-texto-2 transition-colors hover:bg-hover-claro dark:hover:bg-noche-4"
                            >
                              <Icon nombre="x" className="size-4" />
                            </button>
                          </div>
                          {ing.nombre.trim() &&
                            (l.conocido ? (
                              <p className="px-1 pt-1 text-xs text-texto-2">{c.tanda.conocido(formatearDolares(l.conocido.precio), l.conocido.unidad)}</p>
                            ) : (
                              <div className="mt-2 grid grid-cols-2 gap-2 rounded-[12px] bg-hover-claro p-2 dark:bg-noche-3">
                                <input aria-label={c.tanda.unidad} autoComplete="off" maxLength={20} placeholder={c.tanda.unidad + " (" + c.tanda.unidadPlaceholder + ")"} value={ing.unidad} onChange={(ev) => cambiarIngrediente(i, { unidad: ev.target.value })} className={CAMPO_MATERIAL} />
                                <input aria-label={c.tanda.precioUnidad} inputMode="decimal" autoComplete="off" placeholder={c.tanda.precioUnidad + " ($)"} value={ing.precio} onChange={(ev) => cambiarIngrediente(i, { precio: ev.target.value })} className={CAMPO_MATERIAL} />
                                <p className="col-span-2 px-1 text-xs text-texto-2">{c.tanda.nuevo}</p>
                              </div>
                            ))}
                        </div>
                      );
                    })}
                    <BotonKora type="button" variante="secundario" className="mt-2 self-start" onClick={() => setIngredientes((x) => [...x, INGREDIENTE_VACIO])}>
                      <Icon nombre="mas" className="size-4" />
                      {c.tanda.agregar}
                    </BotonKora>
                  </div>
                ) : (
                  <>
                {ingredientes.map((ing, i) => {
                  const l = lineas[i];
                  return (
                    <Card key={i} nivel="plano" className="flex flex-col gap-3 p-3">
                      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-2">
                        <Campo etiqueta={c.tanda.material} list={listaMateriales} autoComplete="off" placeholder={c.tanda.materialPlaceholder} value={ing.nombre} onChange={(ev) => cambiarIngrediente(i, { nombre: ev.target.value })} />
                        {ingredientes.length > 1 && (
                          <button
                            type="button"
                            aria-label={c.tanda.quitarMaterial(i + 1)}
                            onClick={() => setIngredientes((x) => x.filter((_, j) => j !== i))}
                            className="mb-1 flex size-10 items-center justify-center rounded-[10px] text-texto-2 transition-colors hover:bg-gris-100 hover:text-teal-oscuro"
                          >
                            <Icon nombre="x" className="size-4" />
                          </button>
                        )}
                      </div>
                      {ing.nombre.trim() && (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                          <Campo etiqueta={c.tanda.cantidad} autoComplete="off" placeholder={c.tanda.cantidadPlaceholder} value={ing.cantidad} onChange={(ev) => cambiarIngrediente(i, { cantidad: ev.target.value })} />
                          {l.conocido ? (
                            <p className="self-end pb-3 text-sm text-texto-2 sm:col-span-2">{c.tanda.conocido(formatearDolares(l.conocido.precio), l.conocido.unidad)}</p>
                          ) : (
                            <>
                              <Campo etiqueta={c.tanda.unidad} autoComplete="off" maxLength={20} placeholder={c.tanda.unidadPlaceholder} value={ing.unidad} onChange={(ev) => cambiarIngrediente(i, { unidad: ev.target.value })} />
                              <CampoDinero etiqueta={c.tanda.precioUnidad} value={ing.precio} onChange={(ev) => cambiarIngrediente(i, { precio: ev.target.value })} />
                            </>
                          )}
                        </div>
                      )}
                      {(l.costo !== undefined || (ing.nombre.trim() && !l.conocido)) && (
                        <p className="text-sm text-texto-2" aria-live="polite">
                          {l.costo !== undefined ? <strong>{c.tanda.cuesta(formatearDolares(l.costo))}</strong> : c.tanda.nuevo}
                        </p>
                      )}
                    </Card>
                  );
                })}
                <BotonKora type="button" variante="secundario" className="self-start" onClick={() => setIngredientes((x) => [...x, INGREDIENTE_VACIO])}>
                  <Icon nombre="mas" className="size-4" />
                  {c.tanda.agregar}
                </BotonKora>
                  </>
                )}
              </fieldset>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CampoDinero etiqueta={c.tanda.tiempo} value={tiempo} onChange={(ev) => setTiempo(ev.target.value)} />
                <CampoDinero etiqueta={c.tanda.otros} value={otrosTanda} onChange={(ev) => setOtrosTanda(ev.target.value)} />
              </div>
              <p className="text-sm text-texto-2">{c.tanda.gastosDelNegocio}</p>
              <p className="text-sm text-texto-2">
                {c.tanda.cambioDePrecio}{" "}
                <Link href="/productos/materiales" target="_blank" className="font-medium text-teal underline">
                  {c.tanda.misMateriales}
                </Link>
              </p>
            </div>
          )}

          {sugerido !== null && (
            <div className="flex flex-col gap-3 rounded-[12px] border border-linea p-3 sm:flex-row sm:flex-wrap sm:items-end">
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

          {/* El resultado y el botón se quedan a la vista mientras se baja por la ventana */}
          <div className={enLinea ? "flex flex-col gap-3" : "sticky bottom-0 z-10 -mx-5 -mb-5 flex flex-col gap-3 border-t border-linea bg-superficie px-5 pt-3 pb-5"}>
            <Card nivel="plano" tono={perdes ? "error" : costo === null ? "neutra" : "aviso"} aria-live="polite" className="p-3">
              {costo === null ? (
                <p className="text-sm text-texto-2">{enLinea ? c.tanda.sinCosto : t.resumenSinCosto}</p>
              ) : (
                <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                  <span className="text-sm text-texto-2">{c.cadaUna}</span>
                  <strong className="text-xl font-semibold tabular-nums">{formatearDolares(costo)}</strong>
                  {ganancia !== null && (
                    <span className="text-sm text-texto-2">
                      · {perdes ? t.perdidaUnidad.toLowerCase() : t.gananciaUnidad.toLowerCase()} {formatearDolares(Math.abs(ganancia))}
                      {margenReal !== null && !perdes && ` (${margenReal} %)`}
                    </span>
                  )}
                </p>
              )}
            </Card>
            {!enLinea && (
            <div className="flex flex-wrap justify-end gap-2">
              {costo !== null && (
                <BotonKora type="button" variante="secundario" onClick={quitar}>
                  {c.quitar}
                </BotonKora>
              )}
              <BotonKora type="button" onClick={() => ventana.current?.close()}>
                {c.listo}
              </BotonKora>
            </div>
            )}
          </div>
        </div>
    </>
  );

  return (
    <>
      {RUBROS_COSTO.map((k) => (
        <input key={k} type="hidden" name={k} value={rubros[k] === undefined ? "" : dolaresTexto(rubros[k])} />
      ))}
      {recetaAGuardar && <input type="hidden" name="receta" value={recetaAGuardar} />}

      {!enLinea && (
      <button
        type="button"
        onClick={abrir}
        className={estiloCard({
          nivel: costo === null ? "interactivo" : "plano",
          dentroDe: "p-3 md:p-4",
          tono: perdes ? "error" : costo === null ? "neutra" : "aviso",
          className: "flex w-full items-center gap-2 p-3 text-left text-sm font-semibold",
        })}
      >
        <span aria-live="polite" className="min-w-0 flex-1">
          {textoGanancia ?? c.pregunta}
        </span>
        <span className="flex shrink-0 items-center gap-1 text-primary">
          {costo === null ? c.poner : c.cambiar}
          <Icon nombre="adelante" className="size-4" />
        </span>
      </button>
      )}

      {enLinea ? (
      <Card className="flex flex-col gap-4">
        <EncabezadoTarjeta icono="balanza" color="verde" titulo={t.receta.titulo} ayuda={t.receta.ayuda} />
        {cuerpo}
      </Card>
      ) : (
      <Ventana ref={ventana} titulo={c.titulo} ayuda={c.ayuda}>
        {cuerpo}
      </Ventana>
      )}
    </>
  );
}
