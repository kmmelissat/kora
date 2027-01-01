"use client";

import { useEffect, useEffectEvent, useMemo, useState, useTransition, type ChangeEvent } from "react";
import { BarraFormulario } from "@/components/ui/BarraFormulario";
import { BotonKora, EnlaceKora } from "@/components/ui/BotonesKora";
import { estiloCard } from "@/components/ui/Card";
import { useConfirmar } from "@/components/ui/Confirmar";
import { Icon } from "@/components/ui/Icon";
import { MensajeError } from "@/components/ui/MensajeError";
import { SeccionTarjeta } from "@/components/ui/SeccionTarjeta";
import { parseCsv } from "../csv";
import {
  CAMPOS,
  crearExistentes,
  destinoDeFila,
  MAXIMO_FILAS,
  nombreParaGuardar,
  proponerMapeo,
  quitarNotasFinales,
  resolverVariantes,
  validarFila,
  type Campo,
  type Mapeo,
  type ProductoConCodigo,
} from "../mapeo";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { deshacerImportacionAction, importarCsv, revisarCategorias, revisarCodigos, type ResultadoImportar } from "../actions/importar";
import { CategoriasDelArchivo, resumenDeCategorias } from "./CategoriasDelArchivo";
import { ColumnasReconocidas } from "./ColumnasReconocidas";
import { FotoFila } from "./FotoFila";
import { Ayuda, REQUERIDOS, ZonaCarga } from "./PiezasImportar";
import { parseXlsx, pareceExcelViejo, pareceXlsx } from "../xlsx";

const t = textos.productos.importar;
// Se muestran todas las filas hasta aquí (la tabla se desplaza); el límite del archivo es MAXIMO_FILAS y se importan todas igual
const FILAS_EN_PANTALLA = 200;

type Archivo = { nombre: string; encabezados: string[]; filas: string[][]; notas: string[] };

export function ImportarCsv({ negocioId }: { negocioId: string }) {
  const [archivo, setArchivo] = useState<Archivo | null>(null);
  const [mapeo, setMapeo] = useState<Mapeo>({});
  const [error, setError] = useState("");
  const [resultado, setResultado] = useState<Extract<ResultadoImportar, { ok: true }> | null>(null);
  const [deshecha, setDeshecha] = useState("");
  const [soloErrores, setSoloErrores] = useState(false);
  // Ruta de la foto de cada fila, por su lugar en el archivo
  const [fotos, setFotos] = useState<Record<number, string>>({});
  const [pendiente, empezar] = useTransition();
  const confirmar = useConfirmar();
  // Lo que el negocio ya tiene con código propio o de barras, para marcar las filas que ya existen
  const [existentes, setExistentes] = useState<ProductoConCodigo[]>([]);
  const [actualizar, setActualizar] = useState(false);
  // Las categorías que el negocio ya tiene, y si se crean las del archivo que no existen
  const [categoriasPropias, setCategoriasPropias] = useState<string[]>([]);
  const [crearCategorias, setCrearCategorias] = useState(true);

  useEffect(() => {
    if (!archivo) return;
    let vivo = true;
    revisarCodigos()
      .then((lista) => vivo && setExistentes(lista))
      .catch(() => {});
    revisarCategorias()
      .then((lista) => vivo && setCategoriasPropias(lista))
      .catch(() => {});
    return () => {
      vivo = false;
    };
  }, [archivo]);

  const validadas = useMemo(
    () => (archivo ? resolverVariantes(archivo.filas.map((celdas) => validarFila(celdas, mapeo))) : []),
    [archivo, mapeo],
  );
  const buenas = validadas.filter((v) => v.ok).length;
  const malas = validadas.length - buenas;
  // Qué hace cada fila buena con lo que ya existe: se crea, actualiza o se deja fuera
  const destinos = useMemo(() => {
    const ex = crearExistentes(existentes);
    return validadas.map((v) => (v.ok ? destinoDeFila(v.fila, ex, actualizar) : null));
  }, [validadas, existentes, actualizar]);
  const coinciden = useMemo(() => {
    const ex = crearExistentes(existentes);
    return validadas.filter((v) => v.ok && destinoDeFila(v.fila, ex, true).tipo === "actualizar").length;
  }, [validadas, existentes]);
  const aCrear = destinos.filter((d) => d?.tipo === "crear").length;
  const aActualizar = destinos.filter((d) => d?.tipo === "actualizar").length;
  const omitidas = destinos.filter((d) => d?.tipo === "omitir").length;
  // Los que se van a crear sin costo: se crean igual, pero sin costo no se sabe cuánto se gana
  const sinCosto = validadas.filter((v, i) => v.ok && v.fila.costo === null && destinos[i]?.tipo === "crear").length;
  const grupos = new Set(validadas.flatMap((v) => (v.ok && v.fila.grupo ? [v.fila.grupo] : []))).size;
  const tieneRequeridos = REQUERIDOS.every((c) => mapeo[c] !== undefined);
  // Lo que dice el archivo de categorías frente a las que el negocio ya tiene (solo de las filas que se van a importar)
  const categoriasDelArchivo = useMemo(
    () => resumenDeCategorias(validadas.flatMap((v, i) => (v.ok && destinos[i]?.tipo !== "omitir" ? [v.fila.categoria] : [])), categoriasPropias),
    [validadas, destinos, categoriasPropias],
  );

  function cargarTabla(nombre: string, tabla: string[][]) {
    const [encabezados, ...todas] = tabla;
    if (!encabezados || !todas.length) return setError(t.errorVacio);
    const { filas, notas } = quitarNotasFinales(todas, encabezados.length);
    if (!filas.length) return setError(t.errorVacio);
    if (filas.length > MAXIMO_FILAS) return setError(t.errorLimite(MAXIMO_FILAS));
    setArchivo({ nombre, encabezados, filas, notas });
    setFotos({});
    setMapeo(proponerMapeo(encabezados));
    setSoloErrores(false);
    setError("");
  }

  function cargar(nombre: string, texto: string) {
    try {
      cargarTabla(nombre, parseCsv(texto));
    } catch {
      setError(t.errorArchivo);
    }
  }

  async function leerArchivo(f: File) {
    setError("");
    const ext = f.name.toLowerCase().slice(f.name.lastIndexOf("."));
    if (ext === ".xls" || ext === ".xlsb") return setError(t.errorExcelViejo);
    if ([".ods", ".pdf", ".png", ".jpg", ".jpeg", ".webp", ".heic", ".gif"].includes(ext)) {
      return setError(t.errorTipo);
    }
    try {
      const buf = await f.arrayBuffer();
      if (pareceExcelViejo(buf)) return setError(t.errorExcelViejo);
      if (pareceXlsx(buf)) {
        try {
          cargarTabla(f.name, await parseXlsx(buf));
        } catch (e) {
          setError(e instanceof Error && e.message === "vacio" ? t.errorVacio : t.errorArchivo);
        }
        return;
      }
      cargar(f.name, new TextDecoder("utf-8").decode(buf));
    } catch {
      setError(t.errorArchivo);
    }
  }

  function recibirTexto(texto: string, nombre: string) {
    setError("");
    const lineas = texto.split(/\r?\n/).filter((l) => l.trim());
    if (lineas.length < 2 && !/[,\t;]/.test(texto)) return setError(t.errorPegado);
    cargar(nombre, texto);
  }

  async function elegidas(e: ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    e.target.value = "";
    if (f) await leerArchivo(f);
  }

  function importar() {
    if (!archivo) return;
    setError("");
    empezar(async () => {
      const r = await importarCsv(
        archivo.nombre,
        mapeo,
        archivo.filas,
        archivo.filas.map((_, i) => fotos[i] ?? null),
        actualizar,
        crearCategorias,
      );
      if (r.ok) setResultado(r);
      else setError(r.error);
    });
  }

  async function deshacer() {
    if (!resultado?.importacionId) return;
    const ok = await confirmar({
      titulo: t.deshacerTitulo,
      texto: t.deshacerTexto,
      confirmar: t.deshacer,
      peligro: true,
    });
    if (!ok) return;
    setError("");
    empezar(async () => {
      const r = await deshacerImportacionAction(resultado.importacionId!);
      if (r.ok) setDeshecha(t.deshecha(r.quitados));
      else setError(r.error);
    });
  }

  function reiniciar() {
    setArchivo(null);
    setFotos({});
    setMapeo({});
    setResultado(null);
    setDeshecha("");
    setSoloErrores(false);
    setActualizar(false);
    setExistentes([]);
    setError("");
  }

  // Lee lo último que hay en pantalla sin volver a suscribir el "pegar" en cada pintura
  const pegarTexto = useEffectEvent((texto: string) => recibirTexto(texto, t.pegado));

  useEffect(() => {
    if (archivo || resultado) return;
    function alPegar(e: ClipboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      const texto = e.clipboardData?.getData("text")?.trim() ?? "";
      if (!texto) return;
      e.preventDefault();
      pegarTexto(texto);
    }
    window.addEventListener("paste", alPegar);
    return () => window.removeEventListener("paste", alPegar);
  }, [archivo, resultado]);

  if (resultado) {
    return (
      <div className="flex max-w-xl flex-col gap-4">
        <section className={estiloCard({ className: "flex flex-col gap-2" })}>
          <span className={`flex size-10 items-center justify-center rounded-full ${deshecha ? "bg-estado-aviso-fondo text-estado-aviso-texto  " : "bg-estado-ok-fondo text-estado-ok-texto  "}`}>
            <Icon nombre="check" className="size-5" strokeWidth={2.5} />
          </span>
          <h2 className="mt-2 text-lg font-semibold">{deshecha ? t.deshechaTitulo : t.listoTitulo}</h2>
          <p role="status" className="max-w-md text-texto-2">
            {deshecha || t.listoTexto(resultado.creados, resultado.actualizados, resultado.saltadas)}
          </p>
          {!deshecha && resultado.actualizados > 0 && resultado.importacionId && <p className="max-w-md text-sm text-texto-2">{t.deshacerNota}</p>}
          {!deshecha && resultado.conFoto < resultado.creados && (
            <p className="max-w-md text-sm text-texto-2">{t.listoFotos}</p>
          )}
          {!deshecha && resultado.sinCategoria.length > 0 && (
            <p className="max-w-md rounded-xl px-3 py-2 text-sm font-medium bg-estado-aviso-fondo text-estado-aviso-texto  ">{t.categoriasFaltanLuego(resultado.sinCategoria)}</p>
          )}
          <MensajeError>{error}</MensajeError>
          <div className="mt-3 flex flex-wrap gap-3">
            {!deshecha && resultado.importacionId && (
              <BotonKora type="button" variante="secundario" disabled={pendiente} onClick={deshacer}>
                {pendiente ? t.deshaciendo : t.deshacer}
              </BotonKora>
            )}
            <EnlaceKora href="/productos" variante={deshecha ? "secundario" : "primario"}>
              {t.verProductos}
            </EnlaceKora>
            {deshecha && (
              <BotonKora type="button" onClick={reiniciar}>
                {t.otroArchivo}
              </BotonKora>
            )}
          </div>
        </section>
      </div>
    );
  }

  if (!archivo) {
    return (
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
        <ZonaCarga pendiente={pendiente} error={error} alElegir={elegidas} alLeer={leerArchivo} />
        {/* En el celular la plantilla va primero (dice «si ya tienes tu lista, sáltate esto»); en escritorio queda a la derecha */}
        <div className="max-lg:order-first">
          <Ayuda />
        </div>
      </div>
    );
  }

  // Se corrige una columna del archivo: el campo nuevo se le quita a la columna que lo tenía
  function cambiarCampoDeColumna(columna: number, campo: Campo | "") {
    setMapeo((m) => {
      const siguiente = { ...m };
      for (const c of CAMPOS) if (siguiente[c] === columna) delete siguiente[c];
      if (campo) siguiente[campo] = columna;
      return siguiente;
    });
  }

  // Lo que se muestra en la tabla; lo demás que trae el archivo se importa igual y se nombra debajo
  const EN_TABLA = (["nombre", "precio", "cantidad", "categoria"] as Campo[]).filter((c) => mapeo[c] !== undefined);
  const tambien = CAMPOS.filter((c) => mapeo[c] !== undefined && !EN_TABLA.includes(c)).map((c) => t.campos[c].toLowerCase());
  const filasVista = validadas
    .map((v, i) => ({ v, i }))
    .filter(({ v }) => (soloErrores ? !v.ok : true));
  const chip = (clase: string, texto: string) => <span className={`inline-flex w-fit items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${clase}`}>{texto}</span>;

  return (
    <div className="flex flex-col gap-4">
      <div className={estiloCard({ className: "flex flex-wrap items-center gap-3 p-4" })}>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-estado-ok-fondo text-estado-ok-texto">
          <Icon nombre="check" className="size-4" strokeWidth={2.5} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-medium">{t.archivoListo(archivo.nombre, archivo.filas.length)}</p>
          {archivo.notas.length > 0 && <p className="mt-0.5 text-sm text-texto-2">{t.notasIgnoradas(archivo.notas)}</p>}
        </div>
        <BotonKora type="button" variante="secundario" disabled={pendiente} onClick={reiniciar}>
          {t.cambiar}
        </BotonKora>
      </div>

      <ColumnasReconocidas encabezados={archivo.encabezados} filas={archivo.filas} mapeo={mapeo} alCambiar={cambiarCampoDeColumna} />

      {tieneRequeridos && (
        <SeccionTarjeta
          titulo={t.vistaPrevia}
          ayuda={t.resumen(aCrear + aActualizar, malas + omitidas)}
          derecha={
            malas > 0 && (
              <div className="flex rounded-full border border-linea bg-superficie p-0.5 text-sm font-medium">
                <button
                  type="button"
                  onClick={() => setSoloErrores(false)}
                  className={`rounded-full px-3 py-1.5 ${soloErrores ? "text-texto-2" : "bg-primary text-primary-foreground"}`}
                >
                  {t.todas}
                </button>
                <button
                  type="button"
                  onClick={() => setSoloErrores(true)}
                  className={`rounded-full px-3 py-1.5 ${soloErrores ? "bg-primary text-primary-foreground" : "text-texto-2"}`}
                >
                  {t.soloErrores}
                </button>
              </div>
            )
          }
        >
          {tambien.length > 0 && <p className="text-sm text-texto-2">{t.tambien(tambien.join(", "))}</p>}
          {buenas > 0 && sinCosto > 0 && (
            <p className="max-w-xl rounded-xl px-3 py-2 text-sm font-medium bg-estado-aviso-fondo text-estado-aviso-texto">{t.sinCosto(sinCosto)}</p>
          )}
          <div className="max-h-[34rem] overflow-auto rounded-xl border border-linea">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 z-10 bg-superficie-2 text-texto-2 dark:bg-noche-3">
                <tr>
                  <th className="px-3 py-2 font-medium">{t.fila}</th>
                  <th className="px-3 py-2 font-medium">{t.foto}</th>
                  {EN_TABLA.map((c) => (
                    <th key={c} className="px-3 py-2 font-medium">
                      {t.campos[c]}
                    </th>
                  ))}
                  <th className="px-3 py-2 font-medium">{t.estado}</th>
                </tr>
              </thead>
              <tbody>
                {filasVista.slice(0, FILAS_EN_PANTALLA).map(({ v, i }) => {
                  const d = destinos[i];
                  return (
                    <tr key={i} className={`border-t border-linea ${v.ok ? "" : "bg-error-fondo/30"}`}>
                      <td className="px-3 py-2 text-texto-2">{i + 2}</td>
                      <td className="px-3 py-2">
                        {v.ok && (
                          <FotoFila
                            negocioId={negocioId}
                            nombre={v.fila.nombre}
                            ruta={fotos[i]}
                            alCambiar={(ruta) =>
                              setFotos((f) => {
                                const siguiente = { ...f };
                                if (ruta) siguiente[i] = ruta;
                                else delete siguiente[i];
                                return siguiente;
                              })
                            }
                          />
                        )}
                      </td>
                      {EN_TABLA.map((c) => (
                        <td key={c} className="max-w-56 truncate px-3 py-2">
                          {c === "nombre" && v.ok ? nombreParaGuardar(v.fila) : c === "precio" && v.ok ? formatearDolares(v.fila.precio) : mapeo[c] === undefined ? "" : (archivo.filas[i][mapeo[c]!] ?? "")}
                        </td>
                      ))}
                      <td className="px-3 py-2">
                        {!v.ok ? (
                          <span className="inline-flex items-center gap-1 font-medium text-error">
                            <Icon nombre="alerta" className="size-4" />
                            {v.errores.map((e) => t.errores[e]).join(", ")}
                          </span>
                        ) : d?.tipo === "actualizar" ? (
                          chip("bg-estado-accion-fondo text-estado-accion-texto", t.estadoFila.actualiza)
                        ) : d?.tipo === "omitir" ? (
                          <span className="inline-flex flex-col gap-0.5">
                            {chip("bg-estado-aviso-fondo text-estado-aviso-texto", d.motivo === "skuEnUso" ? t.estadoFila.skuEnUso : t.estadoFila.barrasEnUso)}
                            <span className="text-xs text-texto-2">{t.errores[d.motivo]}</span>
                          </span>
                        ) : (
                          <span className="inline-flex flex-wrap items-center gap-1.5">
                            {chip("bg-estado-ok-fondo text-estado-ok-texto", v.fila.etiqueta ? t.okVariante(v.fila.etiqueta) : t.ok)}
                            {v.fila.costo === null && chip("bg-estado-aviso-fondo text-estado-aviso-texto", t.chipSinCosto)}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {filasVista.length > FILAS_EN_PANTALLA && <p className="text-sm text-texto-2">{t.truncado(FILAS_EN_PANTALLA)}</p>}
        </SeccionTarjeta>
      )}

      {tieneRequeridos && <CategoriasDelArchivo filas={categoriasDelArchivo} crear={crearCategorias} alCambiar={setCrearCategorias} />}

      {tieneRequeridos && (
        <SeccionTarjeta titulo={t.resumenTitulo}>
          <dl className="grid gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-2xl font-bold tabular-nums">{aCrear}</dt>
              <dd className="text-sm font-medium">{t.resumenProductos(aCrear).replace(/^\d+ /, "")}</dd>
              <dd className="text-sm text-texto-2">{t.resumenDe(archivo.filas.length)}</dd>
            </div>
            <div>
              <dt className="text-2xl font-bold tabular-nums">{grupos}</dt>
              <dd className="text-sm font-medium">{t.resumenVariantesN(grupos).replace(/^\d+ /, "")}</dd>
              <dd className="text-sm text-texto-2">{t.resumenVariantesDesc}</dd>
            </div>
            <div>
              <dt className="text-2xl font-bold tabular-nums">{malas + omitidas}</dt>
              <dd className="text-sm font-medium">{t.resumenRevisar(malas + omitidas).replace(/^\d+ /, "")}</dd>
              <dd className="text-sm text-texto-2">{t.resumenRevisarDesc}</dd>
            </div>
            {coinciden > 0 && (
              <div>
                <dt className="text-2xl font-bold tabular-nums">{aActualizar}</dt>
                <dd className="text-sm font-medium">{t.resumenActualizar(aActualizar).replace(/^\d+ /, "")}</dd>
                <dd className="text-sm text-texto-2">{t.resumenActualizarDesc}</dd>
              </div>
            )}
          </dl>
          {coinciden > 0 && (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-superficie-2 p-3 dark:bg-noche-3">
              <input type="checkbox" checked={actualizar} onChange={(e) => setActualizar(e.target.checked)} className="mt-1 size-4 accent-primary" />
              <span>
                <span className="block text-sm font-medium">{t.actualizarExistentes(coinciden)}</span>
                <span className="block text-sm text-texto-2">{t.actualizarAyuda}</span>
              </span>
            </label>
          )}
        </SeccionTarjeta>
      )}

      <MensajeError>{error}</MensajeError>
      <BarraFormulario>
        <p role="status" className={`min-w-0 flex-1 truncate text-sm ${tieneRequeridos ? "font-medium text-estado-ok-texto" : "text-texto-2"}`}>
          {tieneRequeridos ? t.resumen(aCrear + aActualizar, malas + omitidas) : t.requeridos}
        </p>
        <BotonKora type="button" variante="secundario" disabled={pendiente} onClick={reiniciar} className="max-sm:hidden">
          {t.otroArchivo}
        </BotonKora>
        <BotonKora type="button" disabled={pendiente || !tieneRequeridos || aCrear + aActualizar === 0} onClick={importar}>
          {pendiente ? t.importando : t.importarYActualizar(aCrear, aActualizar) || t.importar(0)}
        </BotonKora>
      </BarraFormulario>
    </div>
  );
}
