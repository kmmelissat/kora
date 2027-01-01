"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { estiloBoton } from "@/components/ui/Button";
import { MensajeError } from "@/components/ui/MensajeError";
import { RecortarFoto } from "@/components/ui/RecortarFoto";
import { SelectorGaleria } from "@/components/ui/SelectorGaleria";
import { archivosSoltados, esArchivoDeFoto, urlFoto } from "@/lib/fotos";
import { textos } from "@/lib/textos";
import { MAXIMO_FOTOS } from "../limites";
import { ErrorDeFoto, subirFotos } from "@/lib/subirFotos";
import { AbanicoFotos } from "./AbanicoFotos";

import { RADIO_DENTRO, type RellenoDeTarjeta } from "@/components/ui/tarjeta";
const t = textos.productos.fotos;
const l = textos.productos.form.kori;
const lt = textos.productos.lote;

/**
 * La zona para subir fotos: arrastrar y soltar, elegir de la galería o, en el celular, sacar la foto al momento.
 * Las fotos se comprimen y se suben apenas se eligen; el formulario solo guarda las rutas.
 */
export function ZonaFotos({
  negocioId,
  rutas,
  onCambio,
  conKori = false,
  compacto = false,
  maximo = MAXIMO_FOTOS,
  conMiniaturas = true,
  variantesDe,
  dentroDe = "p-4 md:p-5",
  titulo,
  recortar = true,
  mosaico = false,
}: {
  negocioId: string;
  /** El título de la zona cuando todavía no hay fotos (por ejemplo, en Varias fotos) */
  titulo?: string;
  rutas: string[];
  onCambio: (rutas: string[]) => void;
  /** Solo donde Kora de verdad lee la foto y llena la ficha: así la zona no promete lo que no hace */
  conKori?: boolean;
  /** Sin dibujo ni título grande: la foto de un diseño, no la ficha del producto */
  compacto?: boolean;
  /** Cuántas fotos como máximo; por defecto el tope de un producto */
  maximo?: number;
  /** Falso cuando quien la usa ya muestra las fotos en otro lado (el lote las lista con su nombre) */
  conMiniaturas?: boolean;
  /** Con variantes: a cuál(es) pertenece cada foto (por ruta). `texto` va debajo de la foto y `titulo` es el detalle al pasar el mouse */
  variantesDe?: Record<string, { texto: string; titulo: string }>;
  /** El relleno de la tarjeta donde va la zona: su esquina sigue la de la tarjeta (el radio de afuera menos ese relleno) */
  dentroDe?: RellenoDeTarjeta;
  /** Abre el recortador cuadrado con cada foto que se sube. Falso cuando son muchas de una vez (cada una se encuadra entera) */
  recortar?: boolean;
  /** Solo el cuadro grande de «Agregar más fotos», para ponerlo al final de una cuadrícula de tarjetas que ya muestra las fotos (el lote) */
  mosaico?: boolean;
}) {
  const id = useId();
  const camara = useRef<HTMLInputElement>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [encima, setEncima] = useState(false);
  const [error, setError] = useState("");
  // Reordenar: la foto que se arrastra y sobre cuál está
  const [arrastrando, setArrastrando] = useState<number | null>(null);
  const [sobre, setSobre] = useState<number | null>(null);
  const galeria = useRef<{ abrir: (elegidas?: string[]) => void } | null>(null);
  // La foto que se está recortando; quien la pidió espera a que la persona termine (o cancele)
  const [recorte, setRecorte] = useState<{ archivo: File; numero: number; total: number; resolver: (f: File | null) => void } | null>(null);

  function pedirRecorte(archivo: File, numero: number, total: number) {
    return new Promise<File | null>((resolver) => setRecorte({ archivo, numero, total, resolver }));
  }
  const dialogoRecorte = recorte && (
    <RecortarFoto
      key={`${recorte.numero}-${recorte.archivo.name}-${recorte.archivo.size}`}
      archivo={recorte.archivo}
      numero={recorte.numero}
      total={recorte.total}
      onListo={(f) => {
        recorte.resolver(f);
        setRecorte(null);
      }}
      onCancelar={() => {
        recorte.resolver(null);
        setRecorte(null);
      }}
    />
  );

  async function subir(archivos: File[]) {
    // Cada cosa que falla dice su propia razón: antes todo salía como «Máximo 8 fotos»
    const libres = maximo - rutas.length;
    if (libres <= 0) return setError(t.maximo);
    const imagenes = archivos.filter(esArchivoDeFoto).slice(0, libres);
    if (!imagenes.length) return setError(archivos.length ? t.noEsFoto : t.sinArchivo);
    setError("");
    let listas = imagenes;
    if (recortar) {
      listas = [];
      for (const [i, imagen] of imagenes.entries()) {
        const recortada = await pedirRecorte(imagen, i + 1, imagenes.length);
        if (recortada) listas.push(recortada);
      }
      if (!listas.length) return;
    }
    setSubiendo(true);
    try {
      onCambio([...rutas, ...(await subirFotos(listas, negocioId))]);
    } catch (e) {
      setError(e instanceof ErrorDeFoto ? e.message : t.errorSubir);
    } finally {
      setSubiendo(false);
    }
  }

  function elegidas(e: ChangeEvent<HTMLInputElement>) {
    const archivos = [...(e.target.files ?? [])];
    e.target.value = "";
    void subir(archivos);
  }

  async function soltadas(e: DragEvent) {
    e.preventDefault();
    setEncima(false);
    if (subiendo || rutas.length >= maximo) return;
    const { archivos, noSePudo } = await archivosSoltados(e.dataTransfer);
    if (noSePudo) return setError(t.noSePudoBajar);
    void subir(archivos);
  }

  function mover(de: number, a: number) {
    if (a < 0 || a >= rutas.length || de === a) return;
    const nuevas = [...rutas];
    nuevas.splice(a, 0, ...nuevas.splice(de, 1));
    onCambio(nuevas);
  }

  /** Suelta la foto `de` en el hueco `hueco` (0 = antes de la primera, n = después de la última). */
  function insertar(de: number, hueco: number) {
    mover(de, hueco > de ? hueco - 1 : hueco);
    setArrastrando(null);
    setSobre(null);
  }
  // Un hueco que no cambia nada (justo antes o después de la misma foto) no se marca
  const huecoUtil = (hueco: number | null) => arrastrando !== null && hueco !== null && hueco !== arrastrando && hueco !== arrastrando + 1;

  const lleno = rutas.length >= maximo;
  const boton = estiloBoton("secundario", "chico");
  // Vacía y a lo grande: el abanico de fotos con «Elegir fotos» como acción principal
  const abanico = !compacto && rutas.length === 0;

  if (mosaico) {
    return (
      <div className="flex h-full flex-col gap-2">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={() => setEncima(false)}
          onDrop={(e) => void soltadas(e)}
          className={`flex min-h-44 flex-1 flex-col items-center justify-center gap-3 rounded-tarjeta border border-dashed p-5 text-center transition-colors ${
            encima ? "border-primary bg-primary/5" : "border-linea-fuerte bg-superficie-2"
          }`}
        >
          <button
            type="button"
            data-otra-foto
            disabled={subiendo || lleno}
            onClick={() => galeria.current?.abrir()}
            className="group flex flex-col items-center gap-2 rounded-xl px-3 py-2 disabled:opacity-50"
          >
            <span aria-hidden="true" className="grid size-12 place-items-center rounded-full bg-lima-9 text-tinta-12 shadow-menu transition-transform duration-150 group-hover:scale-105 group-active:scale-95">
              <Icon nombre="mas" className="size-6" />
            </span>
            <span className="text-sm font-semibold">{subiendo ? t.subiendo : lt.agregarMas}</span>
          </button>
          <p className="text-sm text-texto-2">
            <span className="max-md:hidden">{lt.arrastraAqui} · </span>
            {lt.deN(rutas.length, maximo)}
          </p>
          <button type="button" disabled={subiendo || lleno} onClick={() => camara.current?.click()} className={`${boton} md:hidden`}>
            <Icon nombre="camara" className="size-4" />
            {l.sacar}
          </button>
        </div>
        <SelectorGaleria
          negocioId={negocioId}
          controlRef={galeria}
          yaPuestas={rutas}
          maximo={maximo - rutas.length}
          recortar={recortar}
          onElegir={(elegidas) => onCambio([...rutas, ...elegidas])}
        />
        <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={elegidas} aria-label={l.sacar} />
        <p role="status" className="sr-only">
          {subiendo ? t.subiendo : ""}
        </p>
        <MensajeError>{error}</MensajeError>
        {dialogoRecorte}
      </div>
    );
  }

  // Con fotos ya puestas: no hace falta la franja grande. Las fotos en fila, un cuadrito para sumar más y se pueden reordenar.
  if (!compacto && conMiniaturas && rutas.length > 0) {
    const cuadro =
      "flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-linea-fuerte bg-superficie-2 text-sm font-medium text-texto-2 transition-colors hover:border-primary hover:bg-primary/5 hover:text-primary active:bg-primary/10 disabled:opacity-50";
    return (
      <div className="flex flex-col gap-3">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            // Reordenando, lo que queda libre del contenedor es "al final"; con archivos, es soltar para subir
            if (arrastrando !== null) setSobre(rutas.length);
            else setEncima(true);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setEncima(false);
            setSobre(null);
          }}
          onDrop={(e) => (arrastrando === null ? void soltadas(e) : (e.preventDefault(), insertar(arrastrando, sobre ?? rutas.length)))}
          className={`-m-2 rounded-tarjeta p-2 transition-colors ${encima ? "bg-primary/5 ring-2 ring-primary/30" : ""}`}
        >
          <ul className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {rutas.map((ruta, i) => {
              const variante = variantesDe?.[ruta];
              return (
                <li
                  key={ruta}
                  draggable
                  onDragStart={(e) => {
                    e.dataTransfer.effectAllowed = "move";
                    setArrastrando(i);
                  }}
                  onDragEnd={() => {
                    setArrastrando(null);
                    setSobre(null);
                  }}
                  onDragOver={(e) => {
                    if (arrastrando === null) return;
                    e.preventDefault();
                    e.stopPropagation();
                    // La mitad de la izquierda es "antes de esta foto"; la de la derecha, "después"
                    const caja = e.currentTarget.getBoundingClientRect();
                    setSobre(e.clientX < caja.left + caja.width / 2 ? i : i + 1);
                  }}
                  className={`group relative ${arrastrando === i ? "opacity-40" : ""}`}
                >
                  {huecoUtil(sobre) && sobre === i && <span aria-hidden="true" className="absolute -left-2 inset-y-0 w-1 rounded-full bg-primary" />}
                  {huecoUtil(sobre) && sobre === i + 1 && i === rutas.length - 1 && (
                    <span aria-hidden="true" className="absolute -right-2 inset-y-0 w-1 rounded-full bg-primary" />
                  )}
                  <div className="relative">
                    <Image
                      src={urlFoto(ruta)}
                      alt={t.foto(i + 1)}
                      width={480}
                      height={480}
                      draggable={false}
                      className="aspect-square w-full cursor-grab rounded-xl border border-linea bg-superficie-2 object-cover active:cursor-grabbing"
                    />
                    {i === 0 && <span className="absolute left-2 top-2 rounded-full bg-black/70 px-2.5 py-0.5 text-xs font-medium text-white">{l.principal}</span>}
                    {variante && (
                      <span title={variante.titulo} className="absolute bottom-2 left-2 max-w-[calc(100%-5rem)] truncate rounded-full bg-chip-lila px-2.5 py-0.5 text-xs font-medium text-chip-texto-lila">
                        {variante.texto}
                      </span>
                    )}
                    <div className="absolute right-2 top-2 flex flex-col gap-1">
                      <button
                        type="button"
                        aria-label={t.quitar(i + 1)}
                        onClick={() => onCambio(rutas.filter((x) => x !== ruta))}
                        className="flex size-7 items-center justify-center rounded-lg border border-linea bg-superficie/95 text-texto shadow-xs hover:bg-superficie-2"
                      >
                        <Icon nombre="x" className="size-4" strokeWidth={2.5} />
                      </button>
                    </div>
                    {rutas.length > 1 && (
                      <div className="absolute bottom-2 right-2 flex gap-0.5 transition-opacity md:opacity-0 md:focus-within:opacity-100 md:group-hover:opacity-100">
                        <button
                          type="button"
                          aria-label={t.moverAntes(i + 1)}
                          disabled={i === 0}
                          onClick={() => mover(i, i - 1)}
                          className="flex size-6 items-center justify-center rounded-md border border-linea bg-superficie/95 text-texto shadow-xs hover:bg-superficie-2 disabled:hidden"
                        >
                          <Icon nombre="flecha" className="size-3.5 rotate-90" />
                        </button>
                        <button
                          type="button"
                          aria-label={t.moverDespues(i + 1)}
                          disabled={i === rutas.length - 1}
                          onClick={() => mover(i, i + 1)}
                          className="flex size-6 items-center justify-center rounded-md border border-linea bg-superficie/95 text-texto shadow-xs hover:bg-superficie-2 disabled:hidden"
                        >
                          <Icon nombre="flecha" className="size-3.5 -rotate-90" />
                        </button>
                      </div>
                    )}
                  </div>
                </li>
              );
            })}
            {!lleno && (
              <li>
                <button type="button" data-otra-foto disabled={subiendo} onClick={() => galeria.current?.abrir()} className={cuadro}>
                  <Icon nombre="mas" className="size-6" />
                  {subiendo ? t.subiendo : t.agregar}
                </button>
              </li>
            )}
            {!lleno && (
              <li className="md:hidden">
                <button type="button" data-otra-foto disabled={subiendo} onClick={() => camara.current?.click()} className={cuadro}>
                  <Icon nombre="camara" className="size-6" />
                  {l.sacar}
                </button>
              </li>
            )}
          </ul>
        </div>
        {rutas.length > 1 && <p className="text-sm text-texto-2">{t.ordenAyuda}</p>}
        <SelectorGaleria
          negocioId={negocioId}
          controlRef={galeria}
          yaPuestas={rutas}
          maximo={maximo - rutas.length}
          recortar={recortar}
          onElegir={(elegidas) => onCambio([...rutas, ...elegidas])}
        />
        <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={elegidas} aria-label={l.sacar} />
        <p role="status" className="sr-only">
          {subiendo ? t.subiendo : ""}
        </p>
        <MensajeError>{error}</MensajeError>
        {dialogoRecorte}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <span id={`${id}-t`} className="sr-only">
        {t.etiqueta}
      </span>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setEncima(true);
        }}
        onDragLeave={() => setEncima(false)}
        onDrop={(e) => void soltadas(e)}
        className={`group/zona relative flex flex-col items-center text-center transition-colors duration-150 ${
          abanico
            ? `rounded-xl gap-3 px-5 py-5 md:grid md:grid-cols-[auto_minmax(0,1fr)] md:items-center md:gap-x-7 md:gap-y-2 md:px-7 md:text-left ${encima ? "bg-primary/5 ring-2 ring-primary/40" : "bg-superficie-2"}`
            : `gap-3 border border-dashed ${compacto ? `${RADIO_DENTRO[dentroDe]} p-3 sm:flex-row sm:text-left` : `${RADIO_DENTRO[dentroDe]} px-5 py-8`} ${encima ? "border-primary bg-primary/5" : "border-linea-fuerte bg-superficie-2"} ${rutas.length && !compacto ? "sm:flex-row sm:text-left" : ""}`
        }`}
      >
        {abanico && (
          <div className="md:row-span-2">
            <AbanicoFotos />
          </div>
        )}
        {!compacto && !abanico && (
          <span aria-hidden="true" className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Icon nombre="subir" className="size-6" />
          </span>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          {!compacto && (
            <>
              <p className="text-lg font-semibold leading-snug">{rutas.length ? l.agregarOtra : (titulo ?? (conKori ? l.zonaTitulo : t.zonaTituloSimple))}</p>
              {abanico && conKori && (
                <ul className="mt-1 mb-1 flex flex-wrap justify-center gap-1.5 md:justify-start">
                  {l.zonaChips.map((chip) => (
                    <li key={chip} className="inline-flex items-center gap-1 rounded-full border border-linea bg-superficie px-2.5 py-1 text-[12.5px] leading-4 text-texto-2">
                      <Check aria-hidden="true" className="size-[13px] text-estado-ok-texto" strokeWidth={2.4} />
                      {chip}
                    </li>
                  ))}
                </ul>
              )}
              {!rutas.length && <p className="text-sm text-texto-2">{conKori ? l.zonaTexto : t.zonaTextoSimple}</p>}
            </>
          )}
          {compacto && <p className="text-sm text-texto-2">{rutas.length ? l.agregarOtra : t.zonaTextoSimple}</p>}
        </div>
        <div className={`flex flex-wrap items-center justify-center gap-2 ${abanico ? "md:justify-start md:self-start" : ""} ${compacto ? "w-full sm:w-auto" : ""}`}>
          {/* «Elegir fotos» abre Mi galería: ahí se eligen las que ya subiste o se suben nuevas */}
          {abanico ? (
            <>
              <SelectorGaleria
                negocioId={negocioId}
                controlRef={galeria}
                yaPuestas={rutas}
                maximo={maximo - rutas.length}
                recortar={recortar}
                onElegir={(elegidas) => onCambio([...rutas, ...elegidas])}
              />
              <button type="button" disabled={subiendo || lleno} onClick={() => galeria.current?.abrir()} className={estiloBoton("primario", "chico")}>
                {l.elegir}
              </button>
            </>
          ) : (
            <SelectorGaleria
              negocioId={negocioId}
              etiqueta={l.elegir}
              yaPuestas={rutas}
              maximo={maximo - rutas.length}
              recortar={recortar}
              onElegir={(elegidas) => onCambio([...rutas, ...elegidas])}
            />
          )}
          {/* En el celular, abre la cámara directo */}
          <button type="button" disabled={subiendo || lleno} onClick={() => camara.current?.click()} className={`${boton} md:hidden`}>
            <Icon nombre="camara" className="size-4" />
            {l.sacar}
          </button>
          {abanico && conKori && <span className="hidden text-[12.5px] text-texto-3 md:inline">{l.zonaArrastra}</span>}
        </div>
        <input ref={camara} type="file" accept="image/*" capture="environment" hidden onChange={elegidas} aria-label={l.sacar} />
      </div>

      <p role="status" className={subiendo ? "text-sm text-texto-2" : "sr-only"}>
        {subiendo ? t.subiendo : ""}
      </p>

      {conMiniaturas && rutas.length > 0 && (
        <ul className="flex flex-wrap gap-3">
          {rutas.map((ruta, i) => (
            <li key={ruta} className="relative">
              <Image
                src={urlFoto(ruta)}
                alt={t.foto(i + 1)}
                width={112}
                height={112}
                className="size-24 rounded-xl border border-linea object-cover"
              />
              {i === 0 && (
                <span className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-lg border border-linea bg-superficie px-2 text-xs font-medium text-texto shadow-xs">
                  {l.principal}
                </span>
              )}
              <button
                type="button"
                aria-label={t.quitar(i + 1)}
                onClick={() => onCambio(rutas.filter((r) => r !== ruta))}
                className="absolute -right-2 -top-2 flex size-8 items-center justify-center rounded-lg border border-linea bg-superficie text-texto shadow-xs hover:bg-superficie-2"
              >
                <Icon nombre="x" className="size-4" strokeWidth={2.5} />
              </button>
            </li>
          ))}
        </ul>
      )}
      <MensajeError>{error}</MensajeError>
      {dialogoRecorte}
    </div>
  );
}
