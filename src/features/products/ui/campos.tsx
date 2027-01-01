"use client";

import { useId, type ComponentProps, type KeyboardEvent, type ReactNode } from "react";
import { limpiarSiNumero, soloNumero } from "@/lib/entrada";
import { CAMPO, CAMPO_CONTENEDOR, ERROR_CAMPO, ETIQUETA_CAMPO } from "@/components/ui/camposKora";
import { textos } from "@/lib/textos";

const t = textos.productos.form;

/** Igual que `Field` y `Textarea` de components/ui (y que las listas desplegables): mismo radio, borde fino, sin sombra ni halo; al enfocar, borde violeta. */
export const estiloCampo = CAMPO;

/** Lo que llenó Kora (resaltado suave) y lo que está escribiendo ahora (pulsa). */
export const MARCA_KORI = "border-estado-accion-texto/35 bg-estado-accion-fondo/60";
export const TRABAJANDO_KORI = "animate-pulse bg-estado-accion-fondo";

/** El chip que marca lo que llenó Kora, para que se note qué revisar. */
export function ChipKori() {
  return (
    <span className="ml-2 inline-flex items-center gap-1 rounded-full bg-estado-accion-fondo px-2 py-0.5 align-middle text-xs font-medium text-estado-accion-texto">
      <span aria-hidden="true">✦</span>
      {t.kori.chip}
    </span>
  );
}

/** Etiqueta de un campo: marca los obligatorios con un asterisco y los que puso Kora con su chip. */
export function Etiqueta({
  htmlFor,
  children,
  requerido,
  kori,
}: {
  htmlFor: string;
  children: ReactNode;
  requerido?: boolean;
  kori?: boolean;
}) {
  return (
    <label htmlFor={htmlFor} className={ETIQUETA_CAMPO}>
      {children}
      {requerido && (
        <span aria-hidden="true" className="ml-0.5 text-error">
          *
        </span>
      )}
      {requerido && <span className="sr-only"> ({t.requerido})</span>}
      {kori && <ChipKori />}
    </label>
  );
}

export function MensajeCampo({ id, children }: { id: string; children?: string }) {
  return children ? (
    <p id={id} className={ERROR_CAMPO}>
      {children}
    </p>
  ) : null;
}

/** Un campo de texto con etiqueta, ayuda de error y, si hace falta, el brillo de "Kora está escribiendo". */
export function Campo({
  etiqueta,
  error,
  requerido,
  kori,
  trabajando,
  className = "",
  onChange,
  ...props
}: {
  etiqueta: string;
  error?: string;
  requerido?: boolean;
  kori?: boolean;
  trabajando?: boolean;
} & ComponentProps<"input">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id} requerido={requerido} kori={kori}>
        {etiqueta}
      </Etiqueta>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${estiloCampo} ${trabajando ? TRABAJANDO_KORI : ""} ${kori ? MARCA_KORI : ""} ${className}`}
        {...props}
        onChange={(e) => {
          e.target.value = limpiarSiNumero(e.target.value, props.inputMode, props.type);
          onChange?.(e);
        }}
      />
      <MensajeCampo id={`${id}-error`}>{error}</MensajeCampo>
    </div>
  );
}

/** Un monto en dólares: el $ va dentro del campo y el teclado del celular es numérico. */
export function CampoDinero({
  etiqueta,
  error,
  requerido,
  onChange,
  ...props
}: { etiqueta: string; error?: string; requerido?: boolean } & Omit<ComponentProps<"input">, "type">) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id} requerido={requerido}>
        {etiqueta}
      </Etiqueta>
      <div className="relative">
        <span aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-medium text-texto-2">
          $
        </span>
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`${estiloCampo} pl-8 tabular-nums`}
          {...props}
          onChange={(e) => {
            e.target.value = soloNumero(e.target.value, true);
            onChange?.(e);
          }}
        />
      </div>
      <MensajeCampo id={`${id}-error`}>{error}</MensajeCampo>
    </div>
  );
}

/** Cantidad con − y +, para no escribir un número de una sola cifra. */
export function Cantidad({
  valor,
  onCambio,
  error,
  name = "cantidad",
  etiqueta = t.cantidad,
  etiquetaOculta = false,
}: {
  valor: string;
  onCambio: (v: string) => void;
  error?: string;
  name?: string;
  etiqueta?: string;
  /** La etiqueta solo la leen los lectores de pantalla: cuando el título de la sección ya dice lo mismo */
  etiquetaOculta?: boolean;
}) {
  const id = useId();
  const n = Number(valor);
  const cambiar = (delta: number) => onCambio(String(Math.max(1, (Number.isInteger(n) ? n : 1) + delta)));
  return (
    <div className="flex flex-col gap-1.5">
      {etiquetaOculta ? (
        <label htmlFor={id} className="sr-only">
          {etiqueta}
        </label>
      ) : (
        <Etiqueta htmlFor={id}>{etiqueta}</Etiqueta>
      )}
      <div className={`${CAMPO_CONTENEDOR} h-[40px] overflow-hidden`}>
        <button
          type="button"
          onClick={() => cambiar(-1)}
          disabled={!(n > 1)}
          aria-label={t.cantidadMenos}
          className="flex h-full w-10 items-center justify-center text-xl text-texto hover:bg-superficie-2 active:bg-superficie-3 disabled:opacity-30"
        >
          −
        </button>
        <input
          id={id}
          name={name}
          inputMode="numeric"
          value={valor}
          onChange={(e) => onCambio(soloNumero(e.target.value, false))}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          className="h-full min-w-0 flex-1 bg-transparent text-center text-base font-medium tabular-nums text-texto outline-none"
        />
        <button
          type="button"
          onClick={() => cambiar(1)}
          aria-label={t.cantidadMas}
          className="flex h-full w-10 items-center justify-center text-xl text-texto hover:bg-superficie-2 active:bg-superficie-3"
        >
          +
        </button>
      </div>
      <MensajeCampo id={`${id}-error`}>{error}</MensajeCampo>
    </div>
  );
}

/** Un bloque del formulario con su título y su ayuda, siempre a la vista. */
export function Seccion({ titulo, ayuda, children }: { titulo: string; ayuda?: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-3xl border border-linea bg-superficie p-5 shadow-xs">
      <div className="flex flex-col">
        <h2 id={id} className="font-semibold">
          {titulo}
        </h2>
        {ayuda && <p className="text-sm text-texto-2">{ayuda}</p>}
      </div>
      {children}
    </section>
  );
}

/** Enter pasa al campo siguiente en vez de guardar a medias; ⌘ o Ctrl + Enter guarda. Va en el onKeyDown del formulario. */
export function atajosDeFormulario(ev: KeyboardEvent<HTMLFormElement>) {
  if (ev.key !== "Enter") return;
  const formulario = ev.currentTarget;
  const destino = ev.target as HTMLElement;
  if (ev.metaKey || ev.ctrlKey) {
    ev.preventDefault();
    formulario.requestSubmit();
  } else if (destino.tagName === "INPUT" && (destino as HTMLInputElement).type !== "checkbox") {
    ev.preventDefault();
    const campos = [
      ...formulario.querySelectorAll<HTMLElement>("input:not([type=hidden]):not([type=file]), textarea, select"),
    ].filter((c) => c.offsetParent !== null && !c.closest("[inert]"));
    campos[campos.indexOf(destino) + 1]?.focus();
  }
}
