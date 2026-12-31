"use client";

import { useEffect, useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { RADIO_DENTRO, type RellenoDeTarjeta } from "@/components/ui/tarjeta";
import { textos } from "@/lib/textos";

const l = textos.productos.form.kori;

export type EstadoKori = "quieto" | "leyendo" | "listo" | "borrosa" | "sin_ia" | "sin_red";

/** Lo que Kori propuso: cuántos campos llenó, lo que no pudo ver y las dos salidas (dar por buena la propuesta o quitarla). */
export type PropuestaKori = {
  campos: number;
  /** «la marca y la categoría»: lo que no se vio en la foto, o null si se vio todo */
  noVisto: string | null;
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
  dentroDe = "p-4 md:p-5",
}: {
  estado: EstadoKori;
  propuesta?: PropuestaKori;
  /** Con una foto que Kori no pudo leer: volver a intentar con otra */
  onOtraFoto?: () => void;
  /** «Llenarlo yo»: cierra el cartel */
  onCerrar?: () => void;
  dentroDe?: RellenoDeTarjeta;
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
    leyendo: { pose: "corriendo", texto: frase === 0 ? l.mirando : l.buscando },
    listo: { pose: "saludo", texto: hizo ? l.veo : l.listo },
    borrosa: { pose: "senala", texto: l.borrosa },
    sin_ia: { pose: "senala", texto: l.sinIA },
    sin_red: { pose: "senala", texto: l.sinRed },
  }[estado];
  const bien = estado === "listo" || estado === "leyendo";
  return (
    <div
      role="status"
      className={`flex animate-entra items-start gap-3 ${RADIO_DENTRO[dentroDe]} p-3 ${bien ? "bg-estado-accion-fondo" : "border border-linea bg-superficie-2"}`}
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
          <p className={`text-sm font-semibold leading-snug ${bien ? "text-estado-accion-texto" : "text-texto"}`}>{contenido.texto}</p>
          {hizo && (
            <p className="text-sm text-texto-2">
              {l.llenoCampos(propuesta.campos)} {l.revisa}
            </p>
          )}
          {hizo && propuesta.noVisto && <p className="text-sm text-texto-2">{l.noVi(propuesta.noVisto)}</p>}
        </div>
        {estado === "borrosa" && (onOtraFoto || onCerrar) && (
          <div className="flex flex-wrap gap-2">
            {onOtraFoto && (
              <BotonKora type="button" onClick={onOtraFoto} className="h-8 px-3 text-[13px]">
                {l.otraFoto}
              </BotonKora>
            )}
            {onCerrar && (
              <BotonKora type="button" variante="secundario" onClick={onCerrar} className="h-8 px-3 text-[13px]">
                {l.llenarYo}
              </BotonKora>
            )}
          </div>
        )}
        {hizo && (
          <div className="flex flex-wrap gap-2">
            <BotonKora type="button" onClick={propuesta.onAceptar} className="h-8 px-3 text-[13px]">
              {l.todoBien}
            </BotonKora>
            <BotonKora type="button" variante="secundario" onClick={propuesta.onQuitar} className="h-8 px-3 text-[13px]">
              {l.quitar}
            </BotonKora>
          </div>
        )}
      </div>
    </div>
  );
}
