import type { ReactNode } from "react";
import { Icon, type NombreIcono } from "@/components/ui/Icon";

const FICHAS = {
  verde: "bg-estado-ok-fondo text-estado-ok-texto",
  celeste: "bg-estado-neutro-fondo text-estado-neutro-texto",
  rosa: "bg-estado-accion-fondo text-estado-accion-texto",
  amarillo: "bg-estado-aviso-fondo text-estado-aviso-texto",
  lila: "bg-estado-accion-fondo text-estado-accion-texto",
} as const;

/** Cabecera de las tarjetas del detalle de producto: ficha de ícono de 32 px, título y, a la derecha, un chip o botón. */
export function EncabezadoTarjeta({
  id,
  icono,
  color,
  titulo,
  ayuda,
  derecha,
}: {
  id?: string;
  /** Sin ícono ni color, el título va solo (las pantallas que no llevan la ficha de color) */
  icono?: NombreIcono;
  color?: keyof typeof FICHAS;
  titulo: string;
  ayuda?: string;
  derecha?: ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      {icono && color && (
        <span aria-hidden="true" className={`grid size-8 shrink-0 place-items-center rounded-lg ${FICHAS[color]}`}>
          <Icon nombre={icono} className="size-4" />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 id={id} className="text-[16px] leading-8 font-semibold">
          {titulo}
        </h2>
        {ayuda && <p className="text-sm text-texto-2">{ayuda}</p>}
      </div>
      {derecha}
    </div>
  );
}
