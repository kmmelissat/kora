"use client";

import { useId, useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { CAMPO } from "@/components/ui/camposKora";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";
import { ponerTema, respuestaDeTema, temasContestados } from "../guiaContexto";

type Props = {
  texto: string;
  max: number;
  onTexto: (nuevo: string) => void;
};

/** Seis preguntas cortas que van escribiendo, una línea por tema, el texto que lee Kori. */
export function GuiaSobreTuTienda({ texto, max, onTexto }: Props) {
  const g = textos.ajustes.tienda.guia;
  const idCampo = useId();
  const [abierto, setAbierto] = useState<string | null>(null);
  const [borrador, setBorrador] = useState("");

  const contestados = temasContestados(
    texto,
    g.temas.map((t) => t.inicio),
  );

  function abrir(id: string, inicio: string) {
    if (abierto === id) {
      setAbierto(null);
      return;
    }
    setBorrador(respuestaDeTema(texto, inicio) ?? "");
    setAbierto(id);
  }

  function guardar(inicio: string) {
    onTexto(ponerTema(texto, inicio, borrador, max));
    setAbierto(null);
  }

  function sumarOpcion(opcion: string) {
    const partes = borrador
      .split(",")
      .map((p) => p.trim())
      .filter(Boolean);
    if (partes.some((p) => p.toLowerCase() === opcion.toLowerCase())) return;
    setBorrador([...partes, opcion].join(", "));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <div className="flex items-baseline justify-between gap-3">
          <p className="text-base font-semibold">{g.titulo}</p>
          <p className="shrink-0 text-xs tabular-nums text-texto-2" aria-live="polite">
            {g.avance(contestados, g.temas.length)}
          </p>
        </div>
        <p className="text-sm text-texto-2">{g.ayuda}</p>
      </div>

      <ul className="flex flex-col divide-y divide-linea overflow-hidden rounded-lg border border-linea">
        {g.temas.map((tema) => {
          const respuesta = respuestaDeTema(texto, tema.inicio);
          const hecho = (respuesta ?? "") !== "";
          const enEdicion = abierto === tema.id;
          const opciones = "opciones" in tema ? tema.opciones : undefined;
          return (
            <li key={tema.id} className="bg-superficie">
              <button
                type="button"
                onClick={() => abrir(tema.id, tema.inicio)}
                aria-expanded={enEdicion}
                className="flex min-h-12 w-full items-center gap-3 px-3.5 py-2 text-left transition-colors hover:bg-superficie-2 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
              >
                <span
                  aria-hidden
                  className={`grid size-[22px] shrink-0 place-items-center rounded-full border ${
                    hecho ? "border-estado-ok-texto bg-estado-ok-fondo text-estado-ok-texto" : "border-linea-fuerte bg-superficie"
                  }`}
                >
                  {hecho && <Icon nombre="check" className="size-3.5" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-sm font-medium">{tema.titulo}</span>
                  {hecho && <span className="truncate text-xs text-texto-2">{respuesta}</span>}
                </span>
                <Icon
                  nombre="flecha"
                  className={`size-4 shrink-0 text-texto-3 transition-transform duration-[120ms] ${enEdicion ? "rotate-180" : ""}`}
                />
              </button>

              {enEdicion && (
                <div className="flex flex-col gap-2.5 border-t border-linea bg-superficie-2 px-3.5 py-3">
                  <p className="text-sm text-texto-2">{tema.ayuda}</p>
                  <label htmlFor={`${idCampo}-${tema.id}`} className="sr-only">
                    {g.campo}
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="shrink-0 text-sm text-texto-2">{tema.inicio.trim()}</span>
                    <input
                      id={`${idCampo}-${tema.id}`}
                      type="text"
                      value={borrador}
                      onChange={(e) => setBorrador(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          guardar(tema.inicio);
                        }
                      }}
                      placeholder={tema.ejemplo}
                      autoFocus
                      className={CAMPO}
                    />
                  </div>
                  {opciones && (
                    <ul className="flex flex-wrap gap-1.5">
                      {opciones.map((o) => (
                        <li key={o}>
                          <button
                            type="button"
                            onClick={() => sumarOpcion(o)}
                            className="inline-flex h-8 items-center rounded-full border border-linea bg-superficie px-3 text-xs font-medium transition-colors hover:border-texto-3 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary"
                          >
                            {o}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <div className="flex flex-wrap justify-end gap-2">
                    {hecho && (
                      <BotonKora
                        type="button"
                        variante="secundario"
                        onClick={() => {
                          onTexto(ponerTema(texto, tema.inicio, "", max));
                          setAbierto(null);
                        }}
                      >
                        {g.quitar}
                      </BotonKora>
                    )}
                    <BotonKora type="button" onClick={() => guardar(tema.inicio)} disabled={!borrador.trim()}>
                      {hecho ? g.actualizar : g.agregar}
                    </BotonKora>
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
