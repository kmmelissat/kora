import { Plus, Table2 } from "lucide-react";
import { cn } from "@/lib/cn";

const HOJA =
  "absolute top-[6px] left-1/2 -ml-[52px] grid size-[104px] place-items-center rounded-tarjeta border border-linea bg-superficie shadow-menu motion-safe:transition-transform motion-safe:duration-200";

/** Las filas de una hoja de cálculo en miniatura: una cabecera verde y renglones grises */
function Hoja({ clase }: { clase: string }) {
  return (
    <span className={cn(HOJA, clase)}>
      <span className="flex w-[68px] flex-col gap-[5px]">
        <span className="h-[9px] rounded-[3px] bg-estado-ok-fondo" />
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="flex gap-[4px]">
            <span className="h-[7px] w-[18px] rounded-[2px] bg-superficie-3" />
            <span className="h-[7px] flex-1 rounded-[2px] bg-superficie-2" />
          </span>
        ))}
      </span>
    </span>
  );
}

/**
 * El dibujo de la zona de subir el archivo: tres hojas de cálculo en abanico y una moneda lima con «+». Es solo
 * decoración: se abre un poco más al pasar el mouse por la zona (el contenedor lleva `group/zona`).
 */
export function AbanicoHojas() {
  return (
    <div aria-hidden="true" className="relative h-[104px] w-[190px] shrink-0">
      <div className="absolute top-0 left-0 h-[128px] w-[230px] origin-top-left scale-[0.8]">
        <Hoja clase="-translate-x-[62px] -rotate-[11deg] group-hover/zona:-translate-x-[76px] group-hover/zona:-rotate-[14deg]" />
        <Hoja clase="translate-x-[62px] rotate-[11deg] group-hover/zona:translate-x-[76px] group-hover/zona:rotate-[14deg]" />
        <span className={cn(HOJA, "-translate-y-[4px]")}>
          <Table2 className="size-[38px] text-estado-ok-texto" strokeWidth={1.4} />
        </span>
        <span className="absolute bottom-0 left-1/2 z-10 -ml-5 grid size-10 place-items-center rounded-full bg-lima-9 text-tinta-12 shadow-menu ring-4 ring-superficie-2">
          <Plus className="size-5" strokeWidth={2.2} />
        </span>
      </div>
    </div>
  );
}
