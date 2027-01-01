"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { textos } from "@/lib/textos";

const l = textos.productos.form.kori;

export type EstadoKori = "quieto" | "ofrece" | "leyendo" | "listo" | "borrosa" | "sin_ia" | "sin_red";

/** Lo que Kori propuso: cuántos campos llenó, lo que no pudo ver y las dos salidas (dar por buena la propuesta o quitarla). */
export type PropuestaKori = {
  campos: number;
  /** Si se da, va en lugar de «Llené N campos.» (el lote dice en cuántos productos) */
  resumen?: string;
  /** «la marca y la categoría»: lo que no se vio en la foto, o null si se vio todo */
  noVisto: string | null;
  /** Lo que Kori supuso y conviene revisar («los modelos»), o null si no supuso nada */
  porRevisar?: string | null;
  onAceptar: () => void;
  onQuitar: () => void;
};

/**
 * Kori con su pose y una frase corta: lo que está haciendo con la foto. Cuando termina, dice qué llenó y deja decidir:
 * «Todo bien» (queda lo escrito, sin marcas) o «Quitar propuestas». Lo que no pudo ver lo dice, no lo inventa.
 */
export function CartelKori({
  estado,
  propuesta,
  onOtraFoto,
  onCerrar,
  onLeer,
  frases,
  textoOferta,
}: {
  estado: EstadoKori;
  /** Las dos frases que se alternan mientras lee, si la pantalla quiere decir otra cosa (por ejemplo, cuál foto va) */
  frases?: readonly [string, string];
  /** Lo que Kori pregunta antes de leer, si la pantalla quiere decir otra cosa (por ejemplo, cuántas fotos son) */
  textoOferta?: string;
  propuesta?: PropuestaKori;
  /** Con una foto que Kori no pudo leer: volver a intentar con otra */
  onOtraFoto?: () => void;
  /** «Llenarlo yo»: cierra el cartel */
  onCerrar?: () => void;
  /** «Llenar con Kori»: la foto no se lee sola, la persona decide cuándo */
  onLeer?: () => void;
}) {
  const [frase, setFrase] = useState(0);
  useEffect(() => {
    if (estado !== "leyendo") return;
    const id = setInterval(() => setFrase((f) => (f + 1) % 2), 1600);
    return () => clearInterval(id);
  }, [estado]);
  if (estado === "quieto") return null;
  const hizo = estado === "listo" && propuesta && propuesta.campos > 0;
  const contenido = {
    ofrece: { pose: "saludo", texto: textoOferta ?? l.ofrece },
    leyendo: { pose: "corriendo", texto: frase === 0 ? (frases?.[0] ?? l.mirando) : (frases?.[1] ?? l.buscando) },
    listo: { pose: "saludo", texto: hizo ? l.veo : l.listo },
    borrosa: { pose: "senala", texto: l.borrosa },
    sin_ia: { pose: "senala", texto: l.sinIA },
    sin_red: { pose: "senala", texto: l.sinRed },
  }[estado];
  const bien = estado === "listo" || estado === "leyendo" || estado === "ofrece";
  // Con botones o varias líneas, Kori queda arriba junto al título; con una sola frase, el texto y Kori van centrados entre sí
  const conBotones = estado === "ofrece" || hizo || (estado === "borrosa" && Boolean(onOtraFoto || onCerrar));
  return (
    <div
      role="status"
      // Mientras lee, el brillo de colores da la vuelta al borde; cuando termina, se queda quieto
      className={`flex animate-entra gap-3 ${conBotones ? "items-start" : "items-center"} rounded-tarjeta p-3 ${bien ? `kori-vidrio kori-brillo-piensa ${estado === "leyendo" ? "" : "kori-vidrio-fijo"} ${estado === "ofrece" ? "kori-vidrio-fino" : ""}` : "border border-linea bg-superficie-2"}`}
    >
      {/* Kori con su pose: es quien está haciendo el trabajo, así que se ve */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/kora/kori-${contenido.pose}.svg`}
        alt=""
        aria-hidden="true"
        className={`aspect-square size-14 shrink-0 object-contain ${estado === "leyendo" ? "motion-safe:animate-pulse" : ""}`}
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
        <div className="flex flex-col gap-0.5">
          <p className={`text-sm font-semibold leading-snug ${estado === "leyendo" ? "kori-brilla" : "text-texto"}`}>{contenido.texto}</p>
          {hizo && (
            <p className="text-sm text-texto-2">
              {propuesta.resumen ?? l.llenoCampos(propuesta.campos)} {l.revisa}
            </p>
          )}
          {hizo && propuesta.noVisto && <p className="text-sm text-texto-2">{l.noVi(propuesta.noVisto)}</p>}
          {hizo && propuesta.porRevisar && <p className="text-sm font-medium text-estado-aviso-texto">{propuesta.porRevisar}</p>}
        </div>
        {/* Mientras mira la foto: una barra que avanza sola, para que se vea que está trabajando */}
        {estado === "leyendo" && (
          <div aria-hidden="true" className="h-1 w-full max-w-56 overflow-hidden rounded-full bg-primary/15">
            <div className="h-full w-1/3 rounded-full bg-primary motion-safe:animate-recorrer motion-reduce:w-full motion-reduce:opacity-40" />
          </div>
        )}
        {estado === "ofrece" && (onLeer || onCerrar) && (
          <div className="flex flex-wrap gap-2">
            {onLeer && (
              <Button type="button" tamano="chico" onClick={onLeer}>
                {l.llenarConKori}
              </Button>
            )}
            {onCerrar && (
              <Button type="button" tamano="chico" variante="secundario" onClick={onCerrar}>
                {l.llenarYo}
              </Button>
            )}
          </div>
        )}
        {estado === "borrosa" && (onOtraFoto || onCerrar) && (
          <div className="flex flex-wrap gap-2">
            {onOtraFoto && (
              <Button type="button" tamano="chico" onClick={onOtraFoto}>
                {l.otraFoto}
              </Button>
            )}
            {onCerrar && (
              <Button type="button" tamano="chico" variante="secundario" onClick={onCerrar}>
                {l.llenarYo}
              </Button>
            )}
          </div>
        )}
        {hizo && (
          <div className="flex flex-wrap gap-2">
            <Button type="button" tamano="chico" onClick={propuesta.onAceptar}>
              {l.todoBien}
            </Button>
            <Button type="button" tamano="chico" variante="secundario" onClick={propuesta.onQuitar}>
              {l.quitar}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
