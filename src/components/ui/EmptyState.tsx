import type { ReactNode } from "react";
import { PoseKori, type NombrePose } from "./PoseKori";

/** Cuando no hay nada que mostrar: Kora, el de la landing, se asoma, dice qué pasa y, si se puede, ofrece una acción. */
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
    <div className={`flex flex-col items-center gap-3 rounded-tarjeta bg-card px-6 py-10 text-center dark:border dark:border-border ${pantalla ? "justify-center md:min-h-[60dvh]" : ""} ${className}`}>
      {kori && <PoseKori nombre={kori} className="w-24" />}
      {titulo && <h2 className="text-lg font-bold">{titulo}</h2>}
      <p className="max-w-sm text-texto-2">{texto}</p>
      {children}
      {accion}
    </div>
  );
}
