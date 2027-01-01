"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { Icon } from "@/components/ui/Icon";
import { CAMPO } from "@/components/ui/camposKora";
import { textos } from "@/lib/textos";
import { MAX_ETIQUETAS, MAX_LARGO_ETIQUETA, leerEtiquetas } from "../fichaTienda";

const t = textos.productos.form.organizar.etiquetas;

/** Etiquetas como fichitas: se escriben, se confirman con Enter o coma y se quitan con la x. Viajan juntas, separadas por coma. */
export function CampoEtiquetas({
  valor,
  onCambio,
  sugerencias,
}: {
  valor: string[];
  onCambio: (v: string[]) => void;
  /** Las que ya usó en otros productos */
  sugerencias: string[];
}) {
  const id = useId();
  const [texto, setTexto] = useState("");
  const llena = valor.length >= MAX_ETIQUETAS;

  function agregar(crudo: string) {
    const nuevas = leerEtiquetas([...valor, crudo].join(","));
    if (nuevas.length !== valor.length) onCambio(nuevas);
    setTexto("");
  }

  function alTeclear(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      if (texto.trim()) agregar(texto);
    } else if (e.key === "Backspace" && !texto && valor.length) {
      onCambio(valor.slice(0, -1));
    }
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {t.etiqueta}
      </label>
      <input type="hidden" name="etiquetas" value={valor.join(",")} />
      {valor.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {valor.map((e) => (
            <li key={e.toLowerCase()} className="inline-flex h-8 items-center gap-1 rounded-full border border-linea bg-superficie-2 pl-3 pr-1 text-sm">
              {e}
              <button
                type="button"
                onClick={() => onCambio(valor.filter((x) => x !== e))}
                aria-label={t.quitar(e)}
                className="grid size-6 place-items-center rounded-full text-texto-2 transition-colors hover:bg-linea hover:text-texto focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              >
                <Icon nombre="x" className="size-3.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <input
        id={id}
        type="text"
        list={`${id}-sugeridas`}
        value={texto}
        disabled={llena}
        maxLength={MAX_LARGO_ETIQUETA}
        onChange={(e) => setTexto(e.target.value)}
        onKeyDown={alTeclear}
        onBlur={() => texto.trim() && agregar(texto)}
        placeholder={llena ? t.maximo : t.placeholder}
        autoComplete="off"
        className={CAMPO}
      />
      <datalist id={`${id}-sugeridas`}>
        {sugerencias
          .filter((s) => !valor.some((v) => v.toLowerCase() === s.toLowerCase()))
          .map((s) => (
            <option key={s} value={s} />
          ))}
      </datalist>
      <p className="text-sm text-texto-2">{t.ayuda}</p>
    </div>
  );
}
