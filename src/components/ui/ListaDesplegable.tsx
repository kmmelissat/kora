"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent } from "react";
import { CAMPO_BASE, ERROR_CAMPO } from "./camposKora";
import { Icon } from "./Icon";

const ESTILOS = {
  panel: `${CAMPO_BASE} h-[40px] px-3 aria-expanded:border-primary`,
  campo: `${CAMPO_BASE} h-[40px] px-3 aria-expanded:border-primary`,
  compacto: `${CAMPO_BASE} h-[32px] max-md:h-[40px] rounded-md! px-2.5 text-[13px] aria-expanded:border-primary`,
  pildora: `${CAMPO_BASE} h-[40px] pr-2 pl-3 font-medium aria-expanded:border-primary`,
} as const;

export type OpcionLista = { valor: string; etiqueta: string; /** Se muestra a la derecha, por ejemplo el costo de envío */ detalle?: string; /** Lo que se lee en el botón cerrado cuando esta opción está elegida (por defecto, su etiqueta) */ etiquetaBoton?: string };

/**
 * La lista desplegable de toda la app: una propia, no el selector del sistema (que en el celular se ve distinto en cada teléfono).
 *
 * Una lista desplegable propia (no el selector del sistema, que en el celular se ve distinto en cada teléfono).
 * Es un combobox accesible: flechas, Inicio/Fin, una letra para saltar, Enter para elegir y Escape para cerrar.
 * Manda su valor en un campo escondido con el `name` que se le da.
 */
export function ListaDesplegable({
  name,
  valor: valorControlado,
  valorInicial = "",
  alCambiar,
  opciones,
  placeholder,
  error,
  abrirAlFallar = 0,
  variante = "panel",
  className = "",
  id: idPropio,
  disabled = false,
  required = false,
}: {
  /** Con nombre, el valor viaja en el formulario; sin nombre (una lista que solo cambia la pantalla), no */
  name?: string;
  /** Si se pasa, la lista es controlada (con `alCambiar`); si no, guarda lo elegido ella misma y lo manda en el formulario */
  valor?: string;
  valorInicial?: string;
  alCambiar?: (valor: string) => void;
  /** "panel": la altura de los campos del panel. "campo": la de los formularios con borde grueso (compra, producto). "compacto": más baja (filtros). "pildora": redonda y baja, para ir al lado de los chips de filtro. */
  variante?: "panel" | "campo" | "compacto" | "pildora";
  /** Clases extra para el botón, por ejemplo para marcar lo que llenó Kora */
  className?: string;
  /** Para enlazar una etiqueta (`htmlFor`) con la lista */
  id?: string;
  disabled?: boolean;
  /** Si es obligatoria, el formulario no se envía mientras no se elija algo (con el aviso del navegador) */
  required?: boolean;
  opciones: OpcionLista[];
  placeholder: string;
  error?: string;
  /** Un número que sube cada vez que hay que abrir la lista porque falta elegir */
  abrirAlFallar?: number;
}) {
  const idAuto = useId();
  const id = idPropio ?? idAuto;
  const raiz = useRef<HTMLDivElement>(null);
  const lista = useRef<HTMLUListElement>(null);
  const [abierta, setAbierta] = useState(false);
  const [arriba, setArriba] = useState(false);
  const [activa, setActiva] = useState(-1);
  const [interno, setInterno] = useState(valorInicial);
  const valor = valorControlado ?? interno;
  const elegida = opciones.find((o) => o.valor === valor);

  const abrir = useCallback(() => {
    setActiva(Math.max(0, opciones.findIndex((o) => o.valor === valor)));
    setAbierta(true);
  }, [opciones, valor]);

  // Cuando falta elegir y la persona intenta seguir, se abre sola
  const [visto, setVisto] = useState(abrirAlFallar);
  if (abrirAlFallar !== visto) {
    setVisto(abrirAlFallar);
    if (abrirAlFallar > 0) abrir();
  }

  // Tocar afuera cierra
  useEffect(() => {
    if (!abierta) return;
    const afuera = (e: MouseEvent) => {
      if (raiz.current && !raiz.current.contains(e.target as Node)) setAbierta(false);
    };
    document.addEventListener("mousedown", afuera);
    return () => document.removeEventListener("mousedown", afuera);
  }, [abierta]);

  // La pantalla no se mueve al abrir: si abajo no hay lugar, la lista se abre hacia arriba (ver `arriba`).
  useLayoutEffect(() => {
    if (!abierta || !lista.current) {
      setArriba(false);
      return;
    }
    const r = lista.current.getBoundingClientRect();
    const reserva = window.matchMedia("(max-width: 767px)").matches ? 112 : 24;
    setArriba(r.bottom > window.innerHeight - reserva);
  }, [abierta, opciones.length]);

  // La opción activa siempre se ve dentro de la lista
  useEffect(() => {
    if (abierta) lista.current?.querySelector<HTMLElement>(`[data-i="${activa}"]`)?.scrollIntoView({ block: "nearest" });
  }, [abierta, activa]);

  function elegir(i: number) {
    const o = opciones[i];
    if (!o) return;
    setInterno(o.valor);
    alCambiar?.(o.valor);
    setAbierta(false);
  }

  function teclado(e: KeyboardEvent<HTMLButtonElement>) {
    if (e.key === "Escape") {
      if (abierta) {
        e.preventDefault();
        setAbierta(false);
      }
      return;
    }
    if (!abierta) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        abrir();
      }
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiva((a) => Math.min(opciones.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiva((a) => Math.max(0, a - 1));
    } else if (e.key === "Home") {
      e.preventDefault();
      setActiva(0);
    } else if (e.key === "End") {
      e.preventDefault();
      setActiva(opciones.length - 1);
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      elegir(activa);
    } else if (e.key?.length === 1 && /\S/.test(e.key)) {
      // Una letra salta a la siguiente opción que empieza con ella
      const letra = e.key.toLowerCase();
      const desde = activa + 1;
      const i = [...opciones.keys()].slice(desde).concat([...opciones.keys()].slice(0, desde)).find((k) => opciones[k].etiqueta.toLowerCase().startsWith(letra));
      if (i !== undefined) setActiva(i);
    }
  }

  return (
    <div ref={raiz} className="relative scroll-mt-20">
      {/* Si es obligatoria, el campo escondido es un texto de verdad (invisible) para que el navegador avise que falta elegir */}
      {required ? (
        <input name={name} value={valor} required readOnly tabIndex={-1} aria-hidden="true" className="sr-only" />
      ) : (
        name && <input type="hidden" name={name} value={valor} />
      )}
      <button
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={abierta}
        aria-controls={`${id}-lista`}
        aria-activedescendant={abierta && activa >= 0 ? `${id}-${activa}` : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        onClick={() => (abierta ? setAbierta(false) : abrir())}
        onKeyDown={teclado}
        className={`${ESTILOS[variante]} flex items-center justify-between gap-3 text-left ${className}`}
      >
        <span className={`truncate ${elegida ? "" : "text-texto-3"}`}>{elegida ? (elegida.etiquetaBoton ?? elegida.etiqueta) : placeholder}</span>
        {elegida?.detalle && <span className="shrink-0 text-sm font-bold text-texto-2">{elegida.detalle}</span>}
        <span
          aria-hidden="true"
          className={`flex size-5 shrink-0 items-center justify-center text-texto-2 transition-transform duration-150 ${abierta ? "rotate-180" : ""}`}
        >
          <Icon nombre="flecha" className="size-4" strokeWidth={2.5} />
        </span>
      </button>
      {error && (
        <p id={`${id}-error`} role="alert" className={`mt-1.5 ${ERROR_CAMPO}`}>
          {error}
        </p>
      )}

      <AnimatePresence>
      {abierta && (
        <motion.ul
          initial={{ opacity: 0, y: arriba ? 4 : -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: arriba ? 4 : -4 }}
          transition={{ duration: 0.14, ease: [0.2, 0.7, 0.2, 1] }}
          ref={lista}
          id={`${id}-lista`}
          role="listbox"
          aria-label={placeholder}
          className={`absolute inset-x-0 z-20 max-h-[min(16rem,45dvh)] overflow-y-auto rounded-xl border border-linea bg-superficie p-1 text-base shadow-menu md:max-h-64 ${
            arriba ? "bottom-full mb-1.5" : "top-full mt-1.5"
          }`}
        >
          {opciones.map((o, i) => {
            const marcada = o.valor === valor;
            return (
              <li
                key={o.valor}
                id={`${id}-${i}`}
                data-i={i}
                role="option"
                aria-selected={marcada}
                // mousedown y no click: así no se pierde el foco del botón antes de elegir
                onMouseDown={(e) => {
                  e.preventDefault();
                  elegir(i);
                }}
                onMouseEnter={() => setActiva(i)}
                className={`flex min-h-[40px] cursor-pointer items-center gap-3 rounded-lg px-3 text-texto active:bg-superficie-3 ${activa === i ? "bg-superficie-2" : ""} ${marcada ? "font-medium" : ""}`}
              >
                <span className="min-w-0 flex-1 truncate">{o.etiqueta}</span>
                {o.detalle && <span className="shrink-0 text-sm text-texto-2">{o.detalle}</span>}
                <span className="flex size-5 shrink-0 items-center justify-center text-primary">
                  {marcada && <Icon nombre="check" className="size-5" strokeWidth={2.5} />}
                </span>
              </li>
            );
          })}
        </motion.ul>
      )}
      </AnimatePresence>
    </div>
  );
}
