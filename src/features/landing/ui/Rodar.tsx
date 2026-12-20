import type { ReactNode } from "react";

/**
 * El texto de un botón que rueda: al pasar el cursor sube y entra una copia desde abajo (escenario.css, `.bx-r`).
 * Cada tipo de botón de la portada tiene su propio gesto; este es el de los botones con relleno.
 */
export function Rodar({ children }: { children: string }): ReactNode {
  return (
    <span className="bx-r" data-t={children}>
      <span>{children}</span>
    </span>
  );
}
