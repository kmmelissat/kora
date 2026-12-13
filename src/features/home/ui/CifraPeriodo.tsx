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

/** "+12 %" → "+12 % vs. semana pasada": contra qué se compara, a la vista. */
function etiquetaCambio(cambio: Cambio, contra: string): string {
  if (cambio.sube === null) return `Igual que ${contra}`;
  return cambio.corto.endsWith("%") ? `${cambio.corto} vs. ${contra.replace(/^(la|el) /, "")}` : cambio.corto;
}

/** La línea de cómo fue la cifra a lo largo del periodo. Es un adorno: los números están en el gráfico de abajo. */
function Tendencia({ puntos }: { puntos: number[] }) {
  const min = Math.min(...puntos);
  const alto = Math.max(...puntos) - min;
  if (puntos.length < 2 || !alto) return null;
  const linea = puntos.map((v, i) => `${(i / (puntos.length - 1)) * 100},${30 - ((v - min) / alto) * 28}`).join(" ");
  return (
    <svg aria-hidden="true" viewBox="0 0 100 32" preserveAspectRatio="none" className="h-8 w-20 shrink-0 opacity-80">
      <polyline points={linea} fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** Una cifra del periodo: ícono en círculo, el número grande y el cambio contra el periodo anterior. Toda la tarjeta lleva al detalle. */
export function CifraPeriodo<T extends string>({
  etiqueta,
  valor,
  cambio,
  contra,
  masEsMalo = false,
  href,
  icono,
  color,
  principal = false,
  nota,
  tendencia,
}: {
  etiqueta: string;
  valor: string | number;
  cambio: Cambio | null;
  /** "la semana pasada", "el mes pasado"… */
  contra: string;
  masEsMalo?: boolean;
  href: Route<T>;
  icono: NombreIcono;
  /** Fondo y color del círculo del ícono */
  color: string;
  /** La cifra que manda: va en morado sólido */
  principal?: boolean;
  nota?: string;
  tendencia?: number[];
}) {
  return (
    <Link href={href} className="group flex rounded-[24px]">
      <Panel className={`flex flex-1 flex-col gap-2 p-5 transition-shadow group-hover:shadow-md ${principal ? "bg-primary! text-primary-foreground" : ""}`}>
        <div className="flex items-center justify-between gap-2">
          <h3 className={`min-w-0 font-sans text-sm font-medium ${principal ? "" : "text-muted-foreground"}`}>{etiqueta}</h3>
          <span aria-hidden="true" className={`flex size-8 shrink-0 items-center justify-center rounded-full ${color}`}>
            <Icon nombre={icono} className="size-4" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-2">
          <p className="font-heading text-[32px] leading-[36px] tracking-normal">{valor}</p>
          {tendencia && <Tendencia puntos={tendencia} />}
        </div>
        <div className="flex min-h-6 flex-wrap items-center gap-2 text-xs">
          {cambio && (
            <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1 font-medium ${principal ? "bg-card text-foreground" : tono(cambio, masEsMalo)}`}>
              {cambio.sube !== null && <Icon nombre="flecha" className={`size-3 ${cambio.sube ? "rotate-180" : ""}`} />}
              <span aria-hidden="true">{etiquetaCambio(cambio, contra)}</span>
              <span className="sr-only">{cambio.texto}</span>
            </span>
          )}
          {nota && <span>{nota}</span>}
          <Icon nombre="diagonal" className={`ml-auto size-4 shrink-0 ${principal ? "" : "text-muted-foreground"}`} />
        </div>
      </Panel>
    </Link>
  );
}
