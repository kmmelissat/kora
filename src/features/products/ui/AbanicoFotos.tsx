import { ImageIcon, Plus } from "lucide-react";
import { cn } from "@/lib/cn";

const HOJA =
  "absolute top-[6px] left-1/2 -ml-[52px] grid size-[104px] place-items-center rounded-tarjeta border border-linea bg-superficie text-texto-3 shadow-menu motion-safe:transition-transform motion-safe:duration-[260ms] motion-safe:ease-out";

/**
 * El dibujo de la zona de fotos vacía: tres fotos fantasma en abanico y una moneda lima con «+». Es solo decoración: el
 * abanico se abre un poco más al pasar el mouse por la zona (el contenedor lleva `group/zona`).
 */
export function AbanicoFotos() {
  return (
    <div aria-hidden="true" className="relative h-[96px] w-[172px] shrink-0">
      <div className="absolute top-0 left-0 h-[128px] w-[230px] origin-top-left scale-[0.75]">
      <span className={cn(HOJA, "-translate-x-[62px] -rotate-[11deg] group-hover/zona:-translate-x-[76px] group-hover/zona:-rotate-[14deg]")}>
        <ImageIcon className="size-[34px] opacity-60" strokeWidth={1.3} />
      </span>
      <span className={cn(HOJA, "translate-x-[62px] rotate-[11deg] group-hover/zona:translate-x-[76px] group-hover/zona:rotate-[14deg]")}>
        <ImageIcon className="size-[34px] opacity-60" strokeWidth={1.3} />
      </span>
      <span className={cn(HOJA, "-translate-y-[4px]")}>
        <ImageIcon className="size-[34px] opacity-60" strokeWidth={1.3} />
      </span>
      <span className="absolute bottom-0 left-1/2 z-10 -ml-5 grid size-10 place-items-center rounded-full bg-lima-9 text-tinta-12 shadow-menu ring-4 ring-superficie-2">
        <Plus className="size-5" strokeWidth={2.2} />
      </span>
      </div>
    </div>
  );
}
