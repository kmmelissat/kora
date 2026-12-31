import type { ReactNode } from "react";
import { PoseKori, type NombrePose } from "./PoseKori";

/** Cuando no hay nada que mostrar: Kori dice qué pasa, qué va a aparecer aquí y, si se puede, ofrece una acción. Tarjeta compacta, no una pantalla vacía. */
export function EmptyState({
  titulo,
  texto,
  children,
  accion,
  kori = "asoma",
  pantalla = false,
  className = "",
}: {
  titulo?: string;
  texto: string;
  /** Entre el texto y la acción: por ejemplo, los pasos de lo que viene */
  children?: ReactNode;
  accion?: ReactNode;
  /** `null` para no mostrar a Kora */
  kori?: NombrePose | null;
  /** Cuando es toda la pantalla: centrado y con la misma altura en todas */
  pantalla?: boolean;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center gap-2 rounded-tarjeta border border-linea bg-superficie px-6 py-10 text-center ${pantalla ? "justify-center md:py-14" : ""} ${className}`}>
      {kori && <PoseKori nombre={kori} className="mb-2 w-28" />}
      {titulo && <h2 className="text-xl font-semibold tracking-tight">{titulo}</h2>}
      <p className="max-w-md text-texto-2">{texto}</p>
      {children}
      {accion}
    </div>
  );
}
