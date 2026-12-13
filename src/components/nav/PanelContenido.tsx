import type { ReactNode } from "react";

/** El interior del panel redondeado: título, descripción y la pantalla. Lo que no quepa se desplaza adentro. */
export function PanelContenido({ titulo, descripcion, children }: { titulo?: string; descripcion?: string; children: ReactNode }) {
  return (
    // `relative`: los sr-only son `absolute` y sin ancestro posicionado le suman altura a la página entera
    <div className="relative min-h-0 flex-1 overflow-y-auto px-4 pt-4 pb-24 md:px-[40px] md:pt-[16px] md:pb-[32px] has-[.barra-formulario]:pb-0">
      <div className="mx-auto flex min-h-full w-full max-w-[1100px] flex-col transition-[max-width] duration-300 ease-in-out group-has-data-[state=collapsed]/sidebar-wrapper:max-w-full">
        {(titulo || descripcion) && (
          <div className="mb-[20px] flex flex-col gap-[20px]">
            {titulo && <h1 className="text-[28px] leading-[32px] tracking-[-0.015em]">{titulo}</h1>}
            {descripcion && <p className="text-[16px] leading-[24px] text-muted-foreground">{descripcion}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
