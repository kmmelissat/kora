"use client";

import { mismaCategoria } from "@/features/categories/nombres";
import Image from "next/image";
import { useActionState, useEffect, useRef, useState, useTransition } from "react";
import { costoUnitario, gananciaDeLote, leerDolares, repartirCostosDeLote, type Cuenta, type MontosPorRubro, type Tarjeta } from "@/domain/index";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Icon } from "@/components/ui/Icon";
import { Interruptor } from "@/components/ui/Interruptor";
import { StatusChip } from "@/components/ui/StatusChip";
import { MensajeError } from "@/components/ui/MensajeError";
import { ListaDesplegable } from "@/components/ui/ListaDesplegable";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { urlFoto } from "@/lib/fotos";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { crearLote, type EstadoLote } from "../actions/lote";
import { sugerirFicha } from "../actions/nuevo";
import { MAXIMO_LOTE } from "../limites";
import { Campo, CampoDinero, ChipKori } from "./campos";
import { LugarDeCompra } from "./LugarDeCompra";
import { SelectorCategoria } from "./SelectorCategoria";
import { ZonaFotos } from "./ZonaFotos";

const t = textos.productos.lote;
const f = textos.productos.form;

/** Todas las categorías del catálogo en una sola lista («Rubro · Categoría»), para elegir la de cada pieza sin dos pasos */

/** Varias fotos, varios productos: Kori pone los nombres, cada pieza lleva su precio y sus unidades, y lo que costó la compra se reparte entre todas. */
/** Las categorías del negocio como opciones; la que propuso Kori y aún no existe también aparece, para poder verla y quitarla */
function opcionesDeCategoria(propias: readonly string[], elegida: string | undefined) {
  const nombres = elegida && !propias.some((c) => mismaCategoria(c, elegida)) ? [...propias, elegida] : propias;
  return nombres.map((nombre) => ({ valor: nombre, etiqueta: nombre }));
}

export function LoteForm({
  negocioId,
  cuentas,
  tarjetas = [],
  fotosIniciales = [],
  categoriasDelNegocio = [],
}: {
  negocioId: string;
  /** Los nombres de las categorías del negocio, en su orden */
  categoriasDelNegocio?: readonly string[];
  cuentas: readonly Cuenta[];
  tarjetas?: readonly Tarjeta[];
  /** Fotos que ya se subieron en Nuevo producto y se traen aquí */
  fotosIniciales?: string[];
}) {
  const [estado, accion, pendiente] = useActionState<EstadoLote, FormData>(crearLote, {});
  const [rutas, setRutas] = useState<string[]>(fotosIniciales);
  // Lo que se escribe por pieza se guarda por ruta: si se quita una foto, no se corren las demás.
  const [nombres, setNombres] = useState<Record<string, string>>({});
  const [precios, setPrecios] = useState<Record<string, string>>({});
  const [cantidades, setCantidades] = useState<Record<string, string>>({});
  const [sugeridos, setSugeridos] = useState<Set<string>>(new Set());
  const [precio, setPrecio] = useState("");
  const [compra, setCompra] = useState<Record<string, string>>({});
  const [reparto, setReparto] = useState<"unidades" | "valor">("unidades");
  // ¿Se pagó todo junto? Si no se sabe, no se pide nada del costo
  const [modoCosto, setModoCosto] = useState<"no_se" | "junto" | "cada">("no_se");
  const [costosPropios, setCostosPropios] = useState<Record<string, string>>({});
  const [aviso, setAviso] = useState("");
  // La categoría de todas, y la de cada pieza si es distinta (Kori propone una por foto)
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState<Record<string, string>>({});
  const [leyendo, empezarLectura] = useTransition();
  const intentadas = useRef(new Set<string>());

  const precioComun = precio.trim() ? leerDolares(precio) : null;
  const cantidadDe = (ruta: string) => Math.max(Math.floor(Number(cantidades[ruta] || 1)) || 1, 1);
  // El precio que de verdad llevará cada pieza: el suyo si lo cambió, y si no el de todas.
  const preciosFinales = rutas.map((r) => {
    const propio = precios[r]?.trim();
    return propio ? leerDolares(propio) : precioComun;
  });
  const sinPrecio = preciosFinales.some((p) => p === null);
  const sinNombre = rutas.filter((r) => !nombres[r]?.trim()).length;
  const listo = rutas.length > 0 && sinNombre === 0 && !sinPrecio;
  const [visibleEnTienda, setVisibleEnTienda] = useState(true);
  const filaLista = (ruta: string, i: number) => Boolean(nombres[ruta]?.trim()) && preciosFinales[i] !== null;
  const listosN = rutas.filter((r, i) => filaLista(r, i)).length;

  // Lo que costó la compra, repartido entre las piezas
  const montos: MontosPorRubro = {};
  for (const [campo, tipo] of [["compra", "compra"], ["envio", "envio"], ["importacion", "importacion"], ["otro", "otro"]] as const) {
    const monto = modoCosto !== "no_se" && compra[campo]?.trim() ? leerDolares(compra[campo]) : null;
    if (monto !== null) montos[tipo] = monto;
  }
  // Si cada uno costó distinto: lo que costó cada unidad de cada pieza
  const propios = rutas.map((r) => (modoCosto === "cada" && costosPropios[r]?.trim() ? leerDolares(costosPropios[r]) : null));
  const hayCosto = Object.keys(montos).length > 0 || propios.some((p) => p !== null);
  const piezas = rutas.map((r, i) => ({ cantidad: cantidadDe(r), precio: preciosFinales[i] ?? 0 }));
  const { porUnidad, compartido } = repartirCostosDeLote({ montos, segun: reparto, piezas, propios });
  // Cuando cada pieza costó distinto, la que se dejó sin su costo queda marcada (el envío compartido no cuenta como su costo)
  const sinCostoPropio = modoCosto === "cada" ? propios.filter((p) => p === null).length : 0;
  const ganancia = hayCosto && !sinPrecio ? gananciaDeLote(piezas, compartido) : null;

  function ponerNombre(ruta: string, nombre: string) {
    setNombres((n) => ({ ...n, [ruta]: nombre }));
    setSugeridos((s) => {
      const nuevo = new Set(s);
      nuevo.delete(ruta);
      return nuevo;
    });
  }

  // Kori lee cada foto apenas se sube, de una en una para no pedirle diez fotos a la IA al mismo tiempo. Solo llena nombres vacíos.
  useEffect(() => {
    const pendientes = rutas.filter((r) => !intentadas.current.has(r) && !nombres[r]?.trim());
    if (!pendientes.length) return;
    pendientes.forEach((r) => intentadas.current.add(r));
    empezarLectura(async () => {
      let sinIA = false;
      let fallaron = 0;
      for (const ruta of pendientes) {
        const r = await sugerirFicha(ruta);
        if ("ficha" in r) {
          setNombres((n) => ({ ...n, [ruta]: n[ruta]?.trim() ? n[ruta] : r.ficha.nombre }));
          setSugeridos((s) => new Set(s).add(ruta));
          if (r.ficha.categoria) setCategorias((c) => ({ ...c, [ruta]: c[ruta] || r.ficha.categoria! }));
        } else if (r.error === "sin_ia") {
          sinIA = true;
          break;
        } else fallaron++;
      }
      setAviso(sinIA ? f.errorFotoSinIA : fallaron ? t.algunasFallaron(fallaron) : "");
    });
    // Solo cuando cambian las fotos: los nombres que se escriben después no deben volver a lanzar la lectura
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rutas]);

  const quitar = (ruta: string) => setRutas((rs) => rs.filter((r) => r !== ruta));

  return (
    <form action={accion} className="flex flex-col gap-6">
      <input type="hidden" name="fotos" value={JSON.stringify(rutas)} />
      <input type="hidden" name="nombres" value={JSON.stringify(rutas.map((r) => nombres[r] ?? ""))} />
      <input type="hidden" name="precios" value={JSON.stringify(rutas.map((r) => precios[r] ?? ""))} />
      <input type="hidden" name="cantidades" value={JSON.stringify(rutas.map((r) => cantidades[r] ?? "1"))} />
      <input type="hidden" name="categorias" value={JSON.stringify(rutas.map((r) => categorias[r] ?? ""))} />
      <input type="hidden" name="reparto" value={reparto} />
      <input type="hidden" name="modo_costo" value={modoCosto} />
      <input type="hidden" name="costos" value={JSON.stringify(rutas.map((r) => costosPropios[r] ?? ""))} />

      <div className={`grid w-full gap-4 ${rutas.length > 0 ? "lg:grid-cols-[minmax(0,1fr)_26rem] lg:items-start" : "max-w-3xl"}`}>
        <div className="flex min-w-0 flex-col gap-4">
        <Card className="flex flex-col gap-4">
          <ZonaFotos negocioId={negocioId} rutas={rutas} onCambio={setRutas} maximo={MAXIMO_LOTE} conMiniaturas={false} titulo={t.zonaTitulo} compacto={rutas.length > 0} recortar={false} />
          {rutas.length === 0 && <p className="text-center text-sm text-texto-2">{t.ayudaVacio(MAXIMO_LOTE)}</p>}
          {rutas.length > 0 && (
            <p role="status" className="flex items-center gap-2 text-sm text-texto-2">
              {leyendo ? (
                <>
                  <ChipKori />
                  {t.leyendo}
                </>
              ) : (
                (aviso && <span className="text-error">{aviso}</span>) || t.piezas(rutas.length)
              )}
            </p>
          )}
        </Card>
          {rutas.length > 0 && (
            <>
            {/* Una fila por foto: lo que se escribe es poco (nombre, precio, unidades), así que no necesita una tarjeta cada una */}
            <Card className="flex flex-col gap-1">
              <EncabezadoTarjeta icono="productos" color="celeste" titulo={t.piezasTitulo} ayuda={t.piezasAyuda} />
              <div className="mt-3 grid grid-cols-1 gap-4 border-b border-linea pb-5 md:grid-cols-2">
                <CampoDinero etiqueta={t.compra.precioTodas} name="precio" placeholder={t.precioPlaceholder} value={precio} onChange={(ev) => setPrecio(ev.target.value)} />
                <SelectorCategoria etiqueta={t.categoriaTodas} valor={categoria} categorias={categoriasDelNegocio} onCambio={setCategoria} />
                <fieldset className="flex flex-col">
                  <legend className="mb-1.5 text-sm font-medium">{f.condicion}</legend>
                  <div className="flex flex-wrap gap-2">
                    {(["nuevo", "usado"] as const).map((c) => (
                      <OpcionRadio key={c} name="condicion" value={c} defaultChecked={c === "nuevo"} titulo={f[c]} />
                    ))}
                  </div>
                  <p className="mt-1 text-sm text-texto-2">{t.detallesAyuda}</p>
                </fieldset>
                              <div className="flex flex-col justify-end md:col-span-2">
                  <input type="hidden" name="visible_en_tienda" value={visibleEnTienda ? "1" : "0"} />
                  <Interruptor titulo={f.tienda.mostrar} ayuda={visibleEnTienda ? f.tienda.mostrarAyuda : f.tienda.ocultoAyuda} activo={visibleEnTienda} onCambio={setVisibleEnTienda} />
                </div>
              </div>
              <ul className="mt-2 flex flex-col">
                {rutas.map((ruta, i) => {
                  const costo = costoUnitario(porUnidad[i]);
                  const precioPieza = preciosFinales[i];
                  const gana = costo !== null && precioPieza !== null ? precioPieza - costo : null;
                  return (
                    <li key={ruta} className="flex items-start gap-3 border-t border-linea py-3 first:border-t-0">
                      <Image
                        src={urlFoto(ruta)}
                        alt={textos.productos.fotos.foto(i + 1)}
                        width={64}
                        height={64}
                        className="size-14 shrink-0 rounded-tarjeta border border-linea object-cover sm:size-16"
                      />
                      <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <div className={`grid gap-2 ${modoCosto === "cada" ? "grid-cols-[minmax(0,1fr)_6rem_4.5rem_6rem] max-sm:grid-cols-[minmax(0,1fr)_5.5rem]" : "grid-cols-[minmax(0,1fr)_6rem_4.5rem] max-sm:grid-cols-[minmax(0,1fr)_5.5rem]"}`}>
                          <div className="max-sm:col-span-2">
                            <Campo
                              etiqueta={t.nombrePieza(i + 1)}
                              requerido
                              maxLength={120}
                              value={nombres[ruta] ?? ""}
                              onChange={(ev) => ponerNombre(ruta, ev.target.value)}
                              kori={sugeridos.has(ruta)}
                            />
                          </div>
                          <CampoDinero
                            etiqueta={t.precioPieza}
                            placeholder={precioComun !== null ? formatearDolares(precioComun).replace("$", "") : ""}
                            value={precios[ruta] ?? ""}
                            onChange={(ev) => setPrecios((p) => ({ ...p, [ruta]: ev.target.value }))}
                          />
                          <Campo
                            etiqueta={t.unidades}
                            inputMode="numeric"
                            value={cantidades[ruta] ?? "1"}
                            onChange={(ev) => setCantidades((c) => ({ ...c, [ruta]: ev.target.value.replace(/\D/g, "") }))}
                          />
                          {modoCosto === "cada" && (
                            <CampoDinero
                              etiqueta={t.compra.costoPieza}
                              value={costosPropios[ruta] ?? ""}
                              onChange={(ev) => setCostosPropios((c) => ({ ...c, [ruta]: ev.target.value }))}
                            />
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          <div className="w-full sm:w-80">
                            <ListaDesplegable
                              variante="compacto"
                              valor={categorias[ruta] ?? ""}
                              alCambiar={(v) => setCategorias((c) => ({ ...c, [ruta]: v }))}
                              opciones={[
                                { valor: "", etiqueta: categoria ? t.categoriaDeTodas(categoria) : f.categorias.sinCategoria },
                                ...opcionesDeCategoria(categoriasDelNegocio, categorias[ruta]),
                              ]}
                              placeholder={t.categoriaPieza}
                            />
                          </div>
                          <StatusChip
                            estado={filaLista(ruta, i) ? "disponible" : "pendiente"}
                            texto={filaLista(ruta, i) ? t.filaLista : !nombres[ruta]?.trim() ? t.filaFaltaNombre : t.filaFaltaPrecio}
                          />
                          {modoCosto === "cada" && propios[i] === null && (
                            <span className="rounded-full bg-estado-aviso-fondo px-3 py-1 text-xs font-semibold text-estado-aviso-texto  ">{t.sinCosto}</span>
                          )}
                          {costo !== null && (
                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${gana !== null && gana < 0 ? "bg-estado-error-fondo text-estado-error-texto" : "bg-estado-ok-fondo text-estado-ok-texto"}`}>
                              {gana === null ? t.costaCada(formatearDolares(costo)) : t.costaYGana(formatearDolares(costo), formatearDolares(gana))}
                            </span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={t.quitarPieza(i + 1)}
                        onClick={() => quitar(ruta)}
                        className="flex size-9 shrink-0 items-center justify-center rounded-full text-texto-2 transition-colors hover:bg-superficie-2 active:bg-superficie-3"
                      >
                        <Icon nombre="x" className="size-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {sinCostoPropio > 0 && <p className="mt-2 rounded-xl px-3 py-2 text-sm font-medium bg-estado-aviso-fondo text-estado-aviso-texto  ">{t.piezasSinCosto(sinCostoPropio)}</p>}
            </Card>
            </>
          )}
        </div>
        {rutas.length > 0 && (
          <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-4">
            <Card className="flex flex-col gap-4">
              <EncabezadoTarjeta icono="billetera" color="amarillo" titulo={t.compra.titulo} ayuda={t.compra.ayuda(rutas.length)} />
              <div className="flex flex-wrap gap-2">
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "no_se"} onChange={() => setModoCosto("no_se")} titulo={t.compra.noSe} />
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "junto"} onChange={() => setModoCosto("junto")} titulo={t.compra.junto} />
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "cada"} onChange={() => setModoCosto("cada")} titulo={t.compra.cada} />
              </div>
              {modoCosto !== "no_se" && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {modoCosto === "junto" ? (
                      <CampoDinero etiqueta={t.compra.productos} name="costo_compra" value={compra.compra ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, compra: ev.target.value }))} />
                    ) : (
                      <p className="self-end pb-3 text-sm text-texto-2 sm:col-span-2">{t.compra.ayudaCada}</p>
                    )}
                    <CampoDinero etiqueta={f.envio} name="costo_envio" value={compra.envio ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, envio: ev.target.value }))} />
                    <CampoDinero etiqueta={f.importacion} name="costo_importacion" value={compra.importacion ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, importacion: ev.target.value }))} />
                    <CampoDinero etiqueta={f.otro} name="costo_otro" value={compra.otro ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, otro: ev.target.value }))} />
                  </div>
                  {hayCosto && (
                    <>
                      <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-sm font-medium">{t.compra.repartir}</legend>
                        <div className="flex flex-wrap gap-2">
                          <OpcionRadio name="reparto-visible" form="sin-formulario" checked={reparto === "unidades"} onChange={() => setReparto("unidades")} titulo={t.compra.porUnidades} />
                          <OpcionRadio name="reparto-visible" form="sin-formulario" checked={reparto === "valor"} onChange={() => setReparto("valor")} titulo={t.compra.porValor} />
                        </div>
                        <p className="text-sm text-texto-2">{reparto === "unidades" ? t.compra.ayudaUnidades : t.compra.ayudaValor}</p>
                      </fieldset>
                      <LugarDeCompra cuentas={cuentas} tarjetas={tarjetas} />
                    </>
                  )}
                  <Card nivel="plano" aria-live="polite" className="p-3">
                    {ganancia !== null ? (
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm text-texto-2">{t.gananciaLote}</span>
                        <strong className={`text-xl tabular-nums ${ganancia < 0 ? "text-error" : "text-estado-ok-texto"}`}>{formatearDolares(ganancia)}</strong>
                      </p>
                    ) : (
                      <p className="text-sm text-texto-2">{t.sinGanancia}</p>
                    )}
                  </Card>
                </>
              )}
            </Card>
            <MensajeError>{estado.error}</MensajeError>
            <div className="flex flex-col gap-3">
              <p role="status" className="text-sm font-medium">
                {t.resumen(listosN, rutas.length - listosN)}
              </p>
              {!listo && (
                <p className="text-sm text-texto-2" aria-live="polite">
                  {sinNombre > 0 ? t.nombresFaltan(sinNombre) : t.errorSinPrecio}
                </p>
              )}
              <BotonKora type="submit" disabled={pendiente || !listo} className="w-full">
                <Icon nombre="check" className="size-4" />
                {pendiente ? t.creando : t.crear(rutas.length)}
              </BotonKora>
            </div>
          </div>
        )}
        {rutas.length === 0 && <MensajeError>{estado.error}</MensajeError>}
      </div>
    </form>
  );
}
