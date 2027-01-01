"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { CAMPO } from "@/components/ui/camposKora";
import { Icon } from "@/components/ui/Icon";
import { limpiarNombre, mismaCategoria, MAX_NOMBRE_CATEGORIA } from "@/features/categories/nombres";
import { textos } from "@/lib/textos";
import { ChipKori, MARCA_KORI, MensajeCampo, TRABAJANDO_KORI } from "./campos";

const t = textos.productos.form.categorias;

/** Hasta aquí se muestran como fichitas para elegir de un toque; con más, se escribe y se elige de la lista */
const MAX_FICHITAS = 8;

const FICHITA =
  "inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

/**
 * La categoría es una de las del negocio (las arma la persona, en «Administrar categorías»). Con pocas se elige con un
 * toque; con muchas se escribe y se elige de la lista. Una que no existe se crea al guardar el producto.
 * Viaja en el campo `categoria` por su nombre; el servidor la busca o la crea.
 */
export function SelectorCategoria({
  etiqueta,
  valor,
  onCambio,
  categorias,
  error,
  kori,
  trabajando,
}: {
  etiqueta: string;
  valor: string;
  onCambio: (v: string) => void;
  /** Los nombres de las categorías del negocio, en su orden */
  categorias: readonly string[];
  error?: string;
  kori?: boolean;
  trabajando?: boolean;
}) {
  const id = useId();
  const [escribiendo, setEscribiendo] = useState(false);
  const marca = `${trabajando ? TRABAJANDO_KORI : ""} ${kori ? MARCA_KORI : ""}`;
  const existe = (nombre: string) => categorias.some((c) => mismaCategoria(c, nombre));
  const esNueva = Boolean(limpiarNombre(valor)) && !existe(valor);
  // La que propuso Kori (o una escrita) que no está en las fichitas también se ve, para poder quitarla
  const fichitas = esNueva && !escribiendo ? [...categorias, valor] : categorias;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-medium">
          {etiqueta}
          {kori && <ChipKori />}
        </label>
        <Link href="/productos/categorias" className="text-sm font-medium text-primary hover:underline">
          {t.administrar}
        </Link>
      </div>
      <input type="hidden" name="categoria" value={valor} />

      {categorias.length <= MAX_FICHITAS ? (
        <div role="radiogroup" aria-label={etiqueta} className="flex flex-wrap gap-2">
          {fichitas.map((nombre) => {
            const elegida = mismaCategoria(nombre, valor);
            return (
              <button
                key={nombre}
                type="button"
                role="radio"
                aria-checked={elegida}
                onClick={() => {
                  setEscribiendo(false);
                  // Tocar la elegida la quita: el producto queda sin categoría
                  onCambio(elegida ? "" : nombre);
                }}
                className={`${FICHITA} ${elegida ? "border-primary bg-primary/10 text-primary" : "border-linea bg-superficie text-texto hover:bg-superficie-2"} ${elegida ? marca : ""}`}
              >
                {nombre}
              </button>
            );
          })}
          {!escribiendo && (
            <button
              id={id}
              type="button"
              onClick={() => {
                setEscribiendo(true);
                onCambio("");
              }}
              className={`${FICHITA} border-dashed border-linea text-texto-2 hover:bg-superficie-2 hover:text-texto`}
            >
              <Icon nombre="mas" className="size-4" />
              {t.nueva}
            </button>
          )}
        </div>
      ) : null}

      {(escribiendo || categorias.length > MAX_FICHITAS) && (
        <>
          <input
            id={categorias.length > MAX_FICHITAS ? id : undefined}
            type="text"
            list={`${id}-lista`}
            value={valor}
            maxLength={MAX_NOMBRE_CATEGORIA}
            autoFocus={escribiendo}
            onChange={(e) => onCambio(e.target.value)}
            placeholder={categorias.length > MAX_FICHITAS ? t.buscar : t.nuevaPlaceholder}
            autoComplete="off"
            aria-invalid={error ? true : undefined}
            // Con fichitas, el campo es solo para escribir un nombre nuevo: sin la flechita de lista del navegador
            className={`${CAMPO} ${marca} ${categorias.length <= MAX_FICHITAS ? "[&::-webkit-calendar-picker-indicator]:hidden" : ""}`}
          />
          <datalist id={`${id}-lista`}>
            {categorias.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </>
      )}

      {esNueva && <p className="text-sm text-texto-2">{t.seCrea(limpiarNombre(valor))}</p>}
      <MensajeCampo id={`${id}-error`}>{error}</MensajeCampo>
    </div>
  );
}
