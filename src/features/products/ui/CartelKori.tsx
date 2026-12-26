"use client";

import { useEffect, useState, type ReactNode } from "react";
import { RADIO_DENTRO, type RellenoDeTarjeta } from "@/components/ui/tarjeta";
import { textos } from "@/lib/textos";

const l = textos.productos.form.kori;

export type EstadoKori = "quieto" | "leyendo" | "listo" | "borrosa" | "sin_ia";

/** Kora en pose y con una frase corta: lo que está haciendo con la foto. `accion` va al final (por ejemplo, deshacer). */
export function CartelKori({ estado, accion, dentroDe = "p-4 md:p-5" }: { estado: EstadoKori; accion?: ReactNode; dentroDe?: RellenoDeTarjeta }) {
  const [frase, setFrase] = useState(0);
  useEffect(() => {
    if (estado !== "leyendo") return;
    const id = setInterval(() => setFrase((f) => (f + 1) % 2), 1600);
    return () => clearInterval(id);
  }, [estado]);
  if (estado === "quieto") return null;
  const contenido = {
    leyendo: { pose: "corriendo", texto: frase === 0 ? l.mirando : l.buscando },
    listo: { pose: "saludo", texto: l.listo },
    borrosa: { pose: "senala", texto: l.borrosa },
    sin_ia: { pose: "senala", texto: l.sinIA },
  }[estado];
  const bien = estado === "listo" || estado === "leyendo";
  return (
    <div
      role="status"
      className={`flex animate-entra items-center gap-3 ${RADIO_DENTRO[dentroDe]} border p-3 ${bien ? "border-lima-7 bg-lima-3" : "border-linea bg-gris-50"}`}
    >
      {/* Kori con su pose: es quien está haciendo el trabajo, así que se ve */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={`/kora/kori-${contenido.pose}.svg`}
        alt=""
        aria-hidden="true"
        className={`aspect-square size-16 shrink-0 object-contain ${estado === "leyendo" ? "motion-safe:animate-pulse" : ""}`}
      />
      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <p className="text-sm font-semibold leading-snug text-lima-12">{contenido.texto}</p>
        {accion}
      </div>
    </div>
  );
}
