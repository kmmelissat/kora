import type { ReactNode } from "react";

/**
 * Los botones de guardar de un formulario, con los botones a la derecha (el principal, el más a la derecha). Va como
 * último elemento del `<form>`. En escritorio flota abajo como una tarjeta centrada, con desenfoque y sombra suave; en el
 * celular es una franja pegada al borde de abajo. En el celular no hay menú abajo, así que no choca con nada. La pantalla le quita su relleno
 * de abajo cuando hay una barra (ver el layout del panel): así queda pegada al borde, sin hueco debajo.
 */
export function BarraFormulario({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`barra-formulario sticky bottom-0 z-20 col-span-full -mx-4 mt-auto flex flex-wrap items-center justify-end gap-3 border-t border-linea bg-superficie px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] md:sticky md:bottom-4 md:mx-auto md:mb-4 md:w-full md:max-w-3xl md:rounded-2xl md:border md:bg-superficie/90 md:px-4 md:py-3 md:shadow-[0_12px_32px_rgb(10_16_23/0.18)] md:backdrop-blur-xl ${className}`}>
      {children}
    </div>
  );
}
