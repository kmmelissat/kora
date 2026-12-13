import type { Route } from "next";
import Link from "next/link";
import { Icon, type NombreIcono } from "@/components/ui/Icon";
import { Panel } from "./Panel";

export type Cambio = { texto: string; corto: string; sube: boolean | null };

/** Lo bueno en verde y lo malo en rojo; lo que no cambió, gris. En los gastos, que suban es lo malo (`masEsMalo`). */
function tono(cambio: Cambio, masEsMalo: boolean): string {
  if (cambio.sube === null) return "bg-gris-100 text-chip-texto-neutro";
  return cambio.sube !== masEsMalo ? "bg-chip-verde text-chip-texto-verde" : "bg-chip-rojo text-chip-texto-rojo";
}

/** Una cifra del periodo: ícono en círculo, el número grande, el cambio contra el periodo anterior y a dónde ver más. */
export function CifraPeriodo<T extends string>({
  etiqueta,
  valor,
  cambio,
  masEsMalo = false,
  href,
  icono,
  principal = false,
}: {
  etiqueta: string;
  valor: string | number;
  cambio: Cambio | null;
  masEsMalo?: boolean;
  href: Route<T>;
  icono: NombreIcono;
  /** La cifra que manda: va en morado sólido */
  principal?: boolean;
}) {
  return (
    <Panel className={`flex flex-col gap-2 p-5 ${principal ? "bg-primary! text-primary-foreground" : ""}`}>
      <div className="flex items-center justify-between gap-2">
        <h3 className={`font-sans text-sm font-medium ${principal ? "" : "text-muted-foreground"}`}>{etiqueta}</h3>
        <Icon nombre={icono} className="size-4" />
      </div>
      <p className="font-heading text-[32px] leading-[36px] tracking-normal">{valor}</p>
      <div className="flex min-h-6 items-center justify-between gap-2">
        {cambio ? (
          <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${principal ? "bg-card text-foreground" : tono(cambio, masEsMalo)}`} title={cambio.texto}>
            {cambio.sube !== null && <Icon nombre="flecha" className={`size-3 ${cambio.sube ? "rotate-180" : ""}`} />}
            {cambio.corto}
            <span className="sr-only"> ({cambio.texto})</span>
          </span>
        ) : (
          <span />
        )}
        <Link href={href} className={`text-xs hover:underline ${principal ? "" : "text-muted-foreground"}`}>
          Ver detalle ↗
        </Link>
      </div>
    </Panel>
  );
}
