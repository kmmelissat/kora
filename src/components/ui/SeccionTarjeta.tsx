import type { ReactNode } from "react";
import { Card } from "./Card";

/**
 * Una sección de una pantalla larga: una tarjeta con su título, una línea de apoyo y, a la derecha, un lugar para un
 * botón o una etiqueta. Se ve igual que las secciones de la ficha de producto, pero sin nada propio de productos.
 */
export function SeccionTarjeta({
  titulo,
  ayuda,
  derecha,
  children,
  className = "",
}: {
  titulo: string;
  ayuda?: string;
  derecha?: ReactNode;
  children?: ReactNode;
  className?: string;
}) {
  return (
    <Card className={`flex min-w-0 flex-col gap-4 ${className}`}>
      <div className="flex min-h-7 items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-tight">{titulo}</h2>
          {ayuda && <p className="mt-0.5 text-sm text-texto-2">{ayuda}</p>}
        </div>
        {derecha && <div className="shrink-0">{derecha}</div>}
      </div>
      {children && <div className="flex min-w-0 flex-col gap-4">{children}</div>}
    </Card>
  );
}
