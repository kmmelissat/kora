import type { ReactNode } from "react";
import { PoseKori, type NombrePose } from "./PoseKori";

/** Cuando no hay nada que mostrar: Kora, el de la landing, se asoma, dice qué pasa y, si se puede, ofrece una acción. */
export function EmptyState({
  titulo,
  texto,
  accion,
  kori = "asoma",
  className = "",
}: {
  titulo?: string;
  texto: string;
  accion?: ReactNode;
  /** `null` para no mostrar a Kora */
  kori?: NombrePose | null;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center gap-3 rounded-[24px] bg-card px-6 py-10 text-center shadow-[0_1px_2px_rgb(14_31_43/0.05),0_4px_16px_rgb(14_31_43/0.04)] dark:border dark:border-border ${className}`}>
      {kori && <PoseKori nombre={kori} className="w-24" />}
      {titulo && <h2 className="text-lg font-bold">{titulo}</h2>}
      <p className="max-w-sm text-texto-2">{texto}</p>
      {accion}
    </div>
  );
}
