"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { cn } from "@/lib/cn";
import { escalaEntera, escalaQueLlena, limitarDesplazo, recortarArchivo } from "@/lib/recorteFoto";
import { textos } from "@/lib/textos";
import { BotonKora } from "./BotonesKora";
import { Segmentado } from "./Segmentado";

const t = textos.productos.fotos.recorte;
const ZOOM_MAXIMO = 4;

/** El encuadre: `z` es el acercamiento (1 = la foto llena el cuadrado) y (nx, ny) el corrimiento, como fracción del visor. */
type Vista = { z: number; nx: number; ny: number };

/**
 * El recortador de fotos: un visor cuadrado donde se arrastra y se acerca la foto, porque las fotos de la tienda son siempre
 * cuadradas. Con «Foto entera» se ve completa y lo que sobra queda en blanco. Devuelve el archivo ya cuadrado, o `null`
 * si la persona lo cancela. Es un <dialog>: el navegador atrapa el foco y cierra con Esc.
 */
export function RecortarFoto({
  archivo,
  numero,
  total,
  onListo,
  onCancelar,
}: {
  archivo: File;
  /** Cuál foto es, de cuántas, cuando se eligieron varias a la vez */
  numero: number;
  total: number;
  onListo: (recortada: File) => void;
  onCancelar: () => void;
}) {
  const dialogo = useRef<HTMLDialogElement>(null);
  const visor = useRef<HTMLDivElement>(null);
  const imagen = useRef<HTMLImageElement>(null);
  const [url] = useState(() => URL.createObjectURL(archivo));
  const [medidas, setMedidas] = useState<{ w: number; h: number } | null>(null);
  const [L, setL] = useState(0);
  const [vista, setVista] = useState<Vista>({ z: 1, nx: 0, ny: 0 });
  const [guardando, setGuardando] = useState(false);
  const punteros = useRef(new Map<number, { x: number; y: number }>());
  const dist = useRef(0);

  useEffect(() => {
    const d = dialogo.current;
    if (d && !d.open) d.showModal();
  }, []);

  // El lado del visor cambia con la pantalla: el corrimiento se guarda como fracción, así no se descuadra
  useEffect(() => {
    const el = visor.current;
    if (!el) return;
    // clientWidth y no getBoundingClientRect: el diálogo abre con una animación de escala que falsearía la medida
    const mirar = new ResizeObserver(() => setL(el.clientWidth));
    mirar.observe(el);
    return () => mirar.disconnect();
  }, []);

  const listo = medidas !== null && L > 0;
  const base = listo ? escalaQueLlena(medidas.w, medidas.h, L) : 1;
  const zMin = listo ? escalaEntera(medidas.w, medidas.h, L) / base : 1;
  const s = base * vista.z;
  // Qué forma de encuadre está puesta (ninguna si se movió o se acercó a mano): así «Llenar» se ve marcado desde el principio
  const centrada = Math.abs(vista.nx) < 0.005 && Math.abs(vista.ny) < 0.005;
  const encuadre: "llenar" | "entera" = centrada && Math.abs(vista.z - 1) < 0.005 ? "llenar" : centrada && Math.abs(vista.z - zMin) < 0.005 ? "entera" : ("" as "llenar");

  /** Aplica un encuadre sin dejar huecos (salvo que la foto sea más chica que el cuadrado, que entonces va centrada). */
  function aplicar(z: number, nx: number, ny: number) {
    if (!listo) return;
    const zz = Math.min(ZOOM_MAXIMO, Math.max(zMin, z));
    const { x, y } = limitarDesplazo(medidas.w, medidas.h, L, base * zz, nx * L, ny * L);
    setVista({ z: zz, nx: x / L, ny: y / L });
  }

  // La rueda del mouse acerca; el oyente es nativo para poder evitar que la página se mueva
  useEffect(() => {
    const el = visor.current;
    if (!el || !listo) return;
    const rueda = (e: WheelEvent) => {
      e.preventDefault();
      aplicar(vista.z * Math.exp(-e.deltaY * 0.002), vista.nx, vista.ny);
    };
    el.addEventListener("wheel", rueda, { passive: false });
    return () => el.removeEventListener("wheel", rueda);
  });

  function alBajar(e: PointerEvent) {
    e.currentTarget.setPointerCapture(e.pointerId);
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.current.size === 2) {
      const [a, b] = [...punteros.current.values()];
      dist.current = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }

  function alMover(e: PointerEvent) {
    const antes = punteros.current.get(e.pointerId);
    if (!antes || !listo) return;
    punteros.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (punteros.current.size === 1) {
      aplicar(vista.z, vista.nx + (e.clientX - antes.x) / L, vista.ny + (e.clientY - antes.y) / L);
    } else if (punteros.current.size === 2) {
      // Pellizco: la distancia entre los dos dedos manda el acercamiento
      const [a, b] = [...punteros.current.values()];
      const ahora = Math.hypot(a.x - b.x, a.y - b.y);
      if (dist.current > 0) aplicar(vista.z * (ahora / dist.current), vista.nx, vista.ny);
      dist.current = ahora;
    }
  }

  function alSoltar(e: PointerEvent) {
    punteros.current.delete(e.pointerId);
    dist.current = 0;
  }

  function alTeclear(e: KeyboardEvent) {
    const paso = 0.03;
    const mover = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[e.key];
    if (mover) {
      e.preventDefault();
      aplicar(vista.z, vista.nx + mover[0], vista.ny + mover[1]);
    } else if (e.key === "+" || e.key === "=") {
      e.preventDefault();
      aplicar(vista.z * 1.1, vista.nx, vista.ny);
    } else if (e.key === "-") {
      e.preventDefault();
      aplicar(vista.z / 1.1, vista.nx, vista.ny);
    }
  }

  function terminar(resultado: File | null) {
    URL.revokeObjectURL(url);
    if (resultado) onListo(resultado);
    else onCancelar();
  }

  async function usar() {
    if (!listo || !imagen.current) return;
    setGuardando(true);
    try {
      terminar(await recortarArchivo(archivo, imagen.current, { w: medidas.w, h: medidas.h, L, s, x: vista.nx * L, y: vista.ny * L }));
    } catch {
      // Si no se pudo recortar, se sigue con la foto tal cual: al subirla se encuadra entera en el cuadrado
      terminar(archivo);
    }
  }

  const varias = total > 1;
  return (
    <dialog
      ref={dialogo}
      aria-labelledby="recorte-titulo"
      onCancel={(e) => {
        e.preventDefault();
        terminar(null);
      }}
      onClick={(e) => e.target === e.currentTarget && terminar(null)}
      className="modal-kora m-auto max-h-[min(92dvh,calc(100dvh-1.5rem))] w-[min(30rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-linea bg-superficie p-0 text-texto shadow-modal backdrop:bg-black/40"
    >
      <div className="flex flex-col gap-4 p-5">
        <div>
          <h2 id="recorte-titulo" className="text-lg font-semibold">
            {t.titulo}
            {varias && <span className="font-normal text-texto-2"> · {t.numero(numero, total)}</span>}
          </h2>
          <p className="text-sm text-texto-2">{t.ayuda}</p>
        </div>

        <div
          ref={visor}
          role="group"
          tabIndex={0}
          aria-label={t.visor}
          onPointerDown={alBajar}
          onPointerMove={alMover}
          onPointerUp={alSoltar}
          onPointerCancel={alSoltar}
          onKeyDown={alTeclear}
          className="relative mx-auto aspect-square w-full max-w-[22rem] cursor-grab touch-none overflow-hidden rounded-xl border border-linea bg-white select-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden active:cursor-grabbing"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            ref={imagen}
            src={url}
            alt=""
            draggable={false}
            onLoad={(e) => setMedidas({ w: e.currentTarget.naturalWidth, h: e.currentTarget.naturalHeight })}
            onError={() => terminar(archivo)}
            className={cn("absolute max-w-none", !listo && "opacity-0")}
            style={
              listo
                ? { width: medidas.w * s, height: medidas.h * s, left: L / 2 + vista.nx * L - (medidas.w * s) / 2, top: L / 2 + vista.ny * L - (medidas.h * s) / 2 }
                : undefined
            }
          />
          {/* Los tercios, para encuadrar */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <span className="absolute inset-y-0 left-1/3 w-px bg-black/20" />
            <span className="absolute inset-y-0 left-2/3 w-px bg-black/20" />
            <span className="absolute inset-x-0 top-1/3 h-px bg-black/20" />
            <span className="absolute inset-x-0 top-2/3 h-px bg-black/20" />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Con una foto cuadrada las dos formas son la misma: no se muestra nada que no cambie nada */}
          {listo && zMin < 0.995 && (
            <Segmentado
              etiqueta={t.encuadre}
              valor={encuadre}
              opciones={[
                { valor: "llenar", etiqueta: t.llenar },
                { valor: "entera", etiqueta: t.entera },
              ]}
              alCambiar={(v) => (v === "llenar" ? aplicar(1, 0, 0) : aplicar(zMin, 0, 0))}
            />
          )}
          <label className="flex min-w-40 flex-1 items-center gap-2 text-sm text-texto-2">
            <span className="sr-only">{t.zoom}</span>
            <input
              type="range"
              min={zMin}
              max={ZOOM_MAXIMO}
              step={0.01}
              value={vista.z}
              disabled={!listo || zMin >= ZOOM_MAXIMO}
              onChange={(e) => aplicar(Number(e.target.value), vista.nx, vista.ny)}
              className="h-6 w-full accent-primary"
            />
          </label>
        </div>

        <div className="flex flex-wrap justify-end gap-2">
          <BotonKora type="button" variante="secundario" onClick={() => terminar(null)} disabled={guardando}>
            {varias ? t.omitir : t.cancelar}
          </BotonKora>
          <BotonKora type="button" onClick={() => void usar()} disabled={!listo || guardando}>
            {guardando ? t.guardando : t.usar}
          </BotonKora>
        </div>
      </div>
    </dialog>
  );
}
