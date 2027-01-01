"use client";

import Image from "next/image";
import { useEffect, useImperativeHandle, useRef, useState, type ChangeEvent, type RefObject } from "react";
import { borrarDeGaleria, borrarFotos, fotosSinUso, listarGaleria, MAXIMO_GALERIA, reemplazarFoto, SIN_TABLA, usosDeFotos } from "@/lib/galeria";
import { archivosSoltados, esArchivoDeFoto, urlFoto } from "@/lib/fotos";
import { ErrorDeFoto, subirFotos } from "@/lib/subirFotos";
import { createClient } from "@/lib/supabase/client";
import { textos } from "@/lib/textos";
import { BotonKora, estiloBotonKora } from "./BotonesKora";
import { useConfirmar } from "./Confirmar";
import { Crop } from "lucide-react";
import { Icon } from "./Icon";
import { RecortarFoto } from "./RecortarFoto";
import { Ventana } from "./Ventana";

const t = textos.galeria;

type Foto = { ruta: string; usos: number };

/** Cuántas fotos se dibujan de entrada; el resto con «Ver más». Cada una se pide al servidor de imágenes. */
const POR_PAGINA = 30;

/** Lo último que se vio de la galería, para abrirla al instante y refrescar por detrás. */
const recuerdo = new Map<string, Foto[]>();

/** Trae la lista y cuántos productos usa cada foto, y la deja en el recuerdo. */
async function traer(negocioId: string, alLlegarLista?: (fotos: Foto[]) => void): Promise<Foto[]> {
  const supabase = createClient();
  const lista = await listarGaleria(supabase, negocioId);
  const guardada = recuerdo.get(negocioId);
  const primera = lista.map((f) => ({ ruta: f.ruta, usos: guardada?.find((g) => g.ruta === f.ruta)?.usos ?? 0 }));
  recuerdo.set(negocioId, primera);
  alLlegarLista?.(primera);
  const usos = await usosDeFotos(supabase, negocioId);
  const completa = primera.map((f) => ({ ...f, usos: usos.get(f.ruta) ?? 0 }));
  recuerdo.set(negocioId, completa);
  return completa;
}

/**
 * Mi galería: un botón que abre una ventana con todas las fotos del negocio. Se pueden subir fotos nuevas (quedan en la
 * galería), borrar las que no usa ningún producto y, si trae `onElegir`, tocar las que se quieren usar donde se abrió.
 * Sin `onElegir` es solo para administrarla.
 */
export function SelectorGaleria({
  negocioId,
  onElegir,
  yaPuestas = [],
  maximo = 8,
  etiqueta = textos.galeria.entrada,
  className = "",
  controlRef,
  reemplazar = false,
  tambien = [],
  recortar = true,
}: {
  negocioId: string;
  /** Con esto la ventana deja elegir fotos y las devuelve; sin esto solo administra */
  onElegir?: (rutas: string[]) => void;
  /** Rutas que ya están donde se va a poner: salen marcadas y no se eligen otra vez */
  yaPuestas?: readonly string[];
  /** Cuántas más caben */
  maximo?: number;
  etiqueta?: string;
  className?: string;
  /** Sin botón: quien la usa la abre con `controlRef.current.abrir(elegidasAhora)` desde su propio botón */
  controlRef?: RefObject<{ abrir: (elegidas?: string[]) => void } | null>;
  /** Las fotos que se tocan son todas las de ese lugar (empieza con las de ahora y puede quedar en ninguna), no se suman */
  reemplazar?: boolean;
  /** Fotos que se ven aunque todavía no estén en la galería guardada */
  tambien?: readonly string[];
  /** Al subir una foto se abre el recortador cuadrado: se encuadra y se guarda. Falso donde llegan muchas de una vez */
  recortar?: boolean;
}) {
  const ventana = useRef<HTMLDialogElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const confirmar = useConfirmar();
  const [fotos, setFotos] = useState<Foto[] | null>(() => recuerdo.get(negocioId) ?? null);
  const [visibles, setVisibles] = useState(POR_PAGINA);
  const [elegidas, setElegidas] = useState<string[]>([]);
  const [subiendo, setSubiendo] = useState(false);
  const [encima, setEncima] = useState(false);
  const [error, setError] = useState("");
  const [limpiando, setLimpiando] = useState(false);
  const [aviso, setAviso] = useState("");
  // La foto que se está recortando; quien la pidió espera a que la persona termine (o cancele)
  const [recorte, setRecorte] = useState<{ archivo: File; numero: number; total: number; resolver: (f: File | null) => void } | null>(null);

  // La lista sale apenas llega; cuántos productos usa cada foto llega después y no frena nada
  const cargar = async () => setFotos(await traer(negocioId, setFotos));

  // Se trae la lista por adelantado, así al abrir ya está
  useEffect(() => {
    if (!recuerdo.has(negocioId)) void traer(negocioId).catch(() => undefined);
  }, [negocioId]);

  async function abrir(iniciales: string[] = []) {
    setElegidas(iniciales);
    setError("");
    setAviso("");
    setVisibles(POR_PAGINA);
    setFotos(recuerdo.get(negocioId) ?? null);
    ventana.current?.showModal();
    try {
      await cargar();
    } catch (e) {
      setFotos([]);
      setError(e instanceof Error && e.message === SIN_TABLA ? t.errorSinTabla : t.errorCargar);
    }
  }

  useImperativeHandle(controlRef, () => ({ abrir: (elegidas) => void abrir(elegidas) }));

  function subidas(e: ChangeEvent<HTMLInputElement>) {
    const archivos = [...(e.target.files ?? [])];
    e.target.value = "";
    void subir(archivos);
  }

  function pedirRecorte(archivo: File, numero: number, total: number) {
    return new Promise<File | null>((resolver) => setRecorte({ archivo, numero, total, resolver }));
  }

  async function subir(todos: File[]) {
    if (!todos.length || subiendo) return;
    const elegibles = todos.filter(esArchivoDeFoto);
    if (!elegibles.length) return setError(t.errorSoloImagenes);
    setError(elegibles.length < todos.length ? t.errorSoloImagenes : "");
    // Cada foto se encuadra antes de guardarse: al cancelar una, esa no se sube
    let archivos = elegibles;
    if (recortar) {
      archivos = [];
      for (const [i, a] of elegibles.entries()) {
        const recortada = await pedirRecorte(a, i + 1, elegibles.length);
        if (recortada) archivos.push(recortada);
      }
      if (!archivos.length) return;
    }
    setSubiendo(true);
    // Una por una, para avisar cuáles fallaron sin perder las que sí subieron
    const nuevas: string[] = [];
    let fallaron = 0;
    for (const archivo of archivos) {
      try {
        nuevas.push(...(await subirFotos([archivo], negocioId)));
      } catch (e) {
        // La galería llena no se arregla con otra foto: se avisa y se deja de intentar
        if (e instanceof ErrorDeFoto) {
          setError(e.message);
          break;
        }
        fallaron++;
      }
    }
    // Las recién subidas quedan elegidas, para usarlas con un toque
    if (onElegir && nuevas.length) setElegidas((e) => [...new Set([...e, ...nuevas])].slice(0, maximo));
    if (fallaron) setError(t.errorSubirAlgunas(fallaron, archivos.length));
    try {
      await cargar();
    } catch (e) {
      setError(e instanceof Error && e.message === SIN_TABLA ? t.errorSinTabla : t.errorCargar);
    }
    setSubiendo(false);
  }

  /** Vuelve a encuadrar una foto de la galería: la recortada ocupa el lugar de la original, también en los productos que la usan */
  async function recortarDeGaleria(ruta: string) {
    if (subiendo) return;
    setError("");
    let archivo: File;
    try {
      const respuesta = await fetch(urlFoto(ruta));
      if (!respuesta.ok) throw new Error("sin foto");
      const blob = await respuesta.blob();
      archivo = new File([blob], "foto.webp", { type: blob.type || "image/webp" });
    } catch {
      return setError(t.errorRecortarLeer);
    }
    const recortada = await pedirRecorte(archivo, 1, 1);
    if (!recortada) return;
    setSubiendo(true);
    try {
      const [nueva] = await subirFotos([recortada], negocioId);
      const ok = await reemplazarFoto(createClient(), negocioId, ruta, nueva).catch(() => false);
      // Si no se pudo cambiar en los productos, queda la nueva junto a la original y nada se pierde
      if (!ok) setError(t.errorReemplazar);
      else setElegidas((e) => e.map((r) => (r === ruta ? nueva : r)));
      await cargar();
    } catch (e) {
      setError(e instanceof ErrorDeFoto ? e.message : t.errorSubirAlgunas(1, 1));
    } finally {
      setSubiendo(false);
    }
  }

  async function borrar(ruta: string) {
    if (!(await confirmar({ titulo: t.confirmarBorrar.titulo, texto: t.confirmarBorrar.texto, confirmar: t.confirmarBorrar.si, peligro: true }))) return;
    setError("");
    const ok = await borrarDeGaleria(createClient(), negocioId, ruta).catch(() => false);
    if (!ok) return setError(t.errorBorrar);
    setElegidas((e) => e.filter((r) => r !== ruta));
    setFotos((f) => {
      const resto = f && f.filter((x) => x.ruta !== ruta);
      if (resto) recuerdo.set(negocioId, resto);
      return resto;
    });
  }

  // Borra de una vez las fotos que ningún producto usa (menos las de esta pantalla y las de hoy)
  async function limpiar() {
    setError("");
    setAviso("");
    setLimpiando(true);
    try {
      const protegidas = [...yaPuestas, ...elegidas, ...tambien];
      const sobran = await fotosSinUso(createClient(), negocioId, protegidas);
      if (!sobran.length) return setAviso(t.nadaQueLimpiar);
      const c = t.confirmarLimpiar(sobran.length);
      if (!(await confirmar({ titulo: c.titulo, texto: c.texto, confirmar: c.si, peligro: true }))) return;
      const borradas = await borrarFotos(createClient(), negocioId, sobran);
      await cargar();
      setAviso(t.limpiadas(borradas));
    } catch {
      setError(t.errorBorrar);
    } finally {
      setLimpiando(false);
    }
  }

  const todas = fotos && [...fotos, ...tambien.filter((r) => !fotos.some((f) => f.ruta === r)).map((ruta) => ({ ruta, usos: 0 }))];
  const alternar = (ruta: string) =>
    setElegidas((e) => {
      if (e.includes(ruta)) return e.filter((r) => r !== ruta);
      if (e.length >= maximo) {
        setError(t.errorMaximo(maximo));
        return e;
      }
      setError("");
      return [...e, ruta];
    });

  function usar() {
    onElegir?.(elegidas);
    ventana.current?.close();
  }

  return (
    <>
      {!controlRef && (
      <button
        type="button"
        disabled={Boolean(onElegir) && maximo <= 0}
        onClick={() => void abrir()}
        className={`${estiloBotonKora("secundario")} ${className}`}
      >
        <Icon nombre="camara" className="size-4" />
        {etiqueta}
      </button>
      )}
      <Ventana ref={ventana} amplia titulo={t.ventana.titulo} ayuda={reemplazar ? t.ventana.ayudaVariante : onElegir ? t.ventana.ayudaElegir(maximo) : t.ventana.ayudaAdministrar}>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-tarjeta border border-peligro-11/20 dark:border-peligro-5/20 bg-error-fondo px-3 py-2 text-sm font-medium text-error">
            <Icon nombre="alerta" className="mt-0.5 size-4 shrink-0" />
            <span className="min-w-0">{error}</span>
          </div>
        )}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setEncima(true);
          }}
          onDragLeave={(e) => e.currentTarget.contains(e.relatedTarget as Node) || setEncima(false)}
          onDrop={(e) => {
            e.preventDefault();
            setEncima(false);
            void archivosSoltados(e.dataTransfer).then(({ archivos, noSePudo }) => (noSePudo ? setError(t.noSePudoBajar) : subir(archivos)));
          }}
          className={`flex min-h-48 flex-col gap-4 rounded-tarjeta transition-colors ${
            encima ? "border-2 border-dashed border-primary bg-estado-accion-fondo p-3 " : ""
          }`}
        >
          {encima ? (
            <p className="m-auto py-10 text-center font-medium text-teal-oscuro">{t.soltar}</p>
          ) : fotos === null ? (
            <p role="status" className="m-auto py-10 text-sm text-texto-2">
              {t.cargando}
            </p>
          ) : (todas ?? []).length === 0 ? (
            // Sin fotos: una sola zona ancha, en vez de un recuadro chico perdido y un texto suelto abajo
            <button
              type="button"
              disabled={subiendo}
              onClick={() => entrada.current?.click()}
              className="flex min-h-48 w-full flex-col items-center justify-center gap-2 rounded-tarjeta border-2 border-dashed border-linea bg-superficie-2 p-6 text-center transition-colors hover:border-primary hover:bg-turquesa-3 disabled:opacity-60 dark:hover:bg-turquesa-12"
            >
              <Icon nombre="subir" className="size-7 text-teal-oscuro" />
              <span className="font-medium text-teal-oscuro">{subiendo ? t.subiendo : t.arrastrar}</span>
              <span className="max-w-sm text-sm text-texto-2">{t.vacia}</span>
              <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={subidas} aria-label={t.subir} />
            </button>
          ) : (
            <ul className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-5">
              <li>
                <button
                  type="button"
                  disabled={subiendo}
                  onClick={() => entrada.current?.click()}
                  className="flex aspect-square w-full flex-col items-center justify-center gap-1.5 rounded-tarjeta border-2 border-dashed border-linea bg-superficie-2 p-2 text-center text-xs font-medium text-teal-oscuro transition-colors hover:border-primary hover:bg-turquesa-3 dark:hover:bg-turquesa-12 disabled:opacity-60"
                >
                  <Icon nombre="subir" className="size-6" />
                  {subiendo ? t.subiendo : fotos.length ? t.subir : t.arrastrar}
                </button>
                <input ref={entrada} type="file" accept="image/*" multiple hidden onChange={subidas} aria-label={t.subir} />
              </li>
              {(todas ?? []).slice(0, visibles).map((f, i) => {
                const puesta = yaPuestas.includes(f.ruta);
                const orden = elegidas.indexOf(f.ruta);
                const marcada = puesta || orden >= 0;
                return (
                  <li key={f.ruta} className="group relative">
                    <button
                      type="button"
                      disabled={!onElegir || puesta}
                      aria-pressed={onElegir ? marcada : undefined}
                      aria-label={t.foto(i + 1)}
                      onClick={() => alternar(f.ruta)}
                      className={`relative block aspect-square w-full overflow-hidden rounded-tarjeta border bg-superficie transition-[border-color,box-shadow,opacity] ${
                        marcada ? "border-primary ring-2 ring-primary" : "border-linea"
                      } ${onElegir && !puesta ? "hover:border-primary" : ""} ${puesta ? "opacity-50" : ""}`}
                    >
                      <Image src={urlFoto(f.ruta)} alt="" width={160} height={160} sizes="160px" className="size-full object-cover" />
                      {orden >= 0 && (
                        <span className="absolute left-2 top-2 flex size-6 items-center justify-center rounded-full bg-teal-oscuro text-xs font-medium text-white shadow-xs">
                          {orden + 1}
                        </span>
                      )}
                      {puesta && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-teal-oscuro/85 px-2 py-0.5 text-[11px] font-medium text-white">{t.yaPuesta}</span>
                      )}
                      {!puesta && f.usos > 0 && (
                        <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-[11px] text-white">{t.enUso(f.usos)}</span>
                      )}
                    </button>
                    {!puesta && (
                      <button
                        type="button"
                        aria-label={t.recortar(i + 1)}
                        title={t.recortar(i + 1)}
                        disabled={subiendo}
                        onClick={() => void recortarDeGaleria(f.ruta)}
                        className="absolute bottom-2 right-2 flex size-7 items-center justify-center rounded-full border border-linea bg-superficie/95 text-texto shadow-xs hover:bg-superficie-2 disabled:opacity-50 md:opacity-0 md:transition-opacity md:focus:opacity-100 md:group-hover:opacity-100"
                      >
                        <Crop className="size-4" strokeWidth={2} />
                      </button>
                    )}
                    {f.usos === 0 && !puesta && (
                      <button
                        type="button"
                        aria-label={t.borrar(i + 1)}
                        onClick={() => borrar(f.ruta)}
                        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full border border-linea bg-white/95 shadow-xs text-error hover:bg-error-fondo md:opacity-0 md:transition-opacity md:focus:opacity-100 md:group-hover:opacity-100"
                      >
                        <Icon nombre="x" className="size-4" strokeWidth={2.5} />
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
          {todas && todas.length > visibles && !encima && (
            <BotonKora type="button" variante="secundario" className="self-center" onClick={() => setVisibles((v) => v + POR_PAGINA)}>
              {t.verMas(todas.length - visibles)}
            </BotonKora>
          )}
        </div>
        {aviso && (
          <p role="status" className="text-sm font-medium text-teal">
            {aviso}
          </p>
        )}
        <div className="sticky bottom-0 -mx-5 -mb-5 flex flex-wrap items-center justify-between gap-3 border-t border-linea bg-superficie px-5 py-3">
          <div className="flex min-w-0 flex-col gap-0.5">
            {onElegir && <p className="text-sm text-texto-2">{t.elegidas(elegidas.length)}</p>}
            {fotos && fotos.length > 0 && (
              <p className="flex flex-wrap items-center gap-x-3 text-sm text-texto-2">
                <span>{t.cuantasDe(fotos.length, MAXIMO_GALERIA)}</span>
                <button type="button" disabled={limpiando} onClick={() => void limpiar()} className="font-medium text-teal underline disabled:opacity-60">
                  {limpiando ? t.limpiando : t.limpiar}
                </button>
              </p>
            )}
          </div>
          {onElegir ? (
            <div className="flex items-center gap-2">
              <BotonKora type="button" variante="secundario" onClick={() => ventana.current?.close()}>
                {t.cancelar}
              </BotonKora>
              <BotonKora type="button" disabled={!reemplazar && !elegidas.length} onClick={usar}>
                {reemplazar ? t.listo : t.usar(elegidas.length)}
              </BotonKora>
            </div>
          ) : (
            <BotonKora type="button" onClick={() => ventana.current?.close()}>
              {t.cerrar}
            </BotonKora>
          )}
        </div>
      </Ventana>
      {recorte && (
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
      )}
    </>
  );
}
