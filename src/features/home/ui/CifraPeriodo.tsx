import type { Route } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Panel } from "./Panel";

export type Cambio = { texto: string; corto: string; sube: boolean | null };

/** Lo bueno en verde y lo malo en rojo; lo que no cambió, en el gris del texto. En los gastos, que suban es lo malo (`masEsMalo`). */
function tono(cambio: Cambio, masEsMalo: boolean): string {
  if (cambio.sube === null) return "text-texto-2";
  return cambio.sube !== masEsMalo ? "text-chip-texto-verde" : "text-chip-texto-rojo";
}

/** "$407.40" → "$407" grande y ".40" más chico y tenue: la vista va a los dólares, no a los centavos. */
function Cifra({ valor }: { valor: string | number }) {
  const partes = typeof valor === "string" ? /^(.*)(\.\d{2})$/.exec(valor) : null;
  return (
    <p className="font-heading text-[36px] leading-[40px] tracking-normal">
      {partes ? (
        <>
          {partes[1]}
          <span className="text-[0.55em] opacity-55">{partes[2]}</span>
        </>
      ) : (
        valor
      )}
    </p>
  );
}

/** "+12 %" → "+12 % vs. semana pasada": contra qué se compara, a la vista. */
export function etiquetaCambio(cambio: Cambio, contra: string): string {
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

/** Una cifra del periodo: la etiqueta, el número grande y el cambio contra el periodo anterior. Toda la tarjeta lleva al detalle. */
export function CifraPeriodo<T extends string>({
  etiqueta,
  valor,
  cambio,
  contra,
  masEsMalo = false,
  href,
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
  /** La cifra que manda: va en morado sólido */
  principal?: boolean;
  nota?: string;
  tendencia?: number[];
}) {
  return (
    <Link href={href} className="group flex rounded-tarjeta">
      <Panel className={`flex flex-1 flex-col gap-4 p-5 transition-shadow group-hover:shadow-md ${principal ? "bg-primary! text-primary-foreground" : ""}`}>
        <div className="flex items-center gap-2.5">
          <h3 className={`min-w-0 flex-1 font-sans text-sm font-medium ${principal ? "" : "text-muted-foreground"}`}>{etiqueta}</h3>
          <Icon nombre="diagonal" className="size-4 shrink-0 opacity-0 transition-opacity group-hover:opacity-70 group-focus-visible:opacity-70" />
        </div>
        <div className="flex items-end justify-between gap-2">
          <Cifra valor={valor} />
          {tendencia && <Tendencia puntos={tendencia} />}
        </div>
        <div className="mt-auto flex min-h-5 flex-wrap items-center gap-x-2 text-xs">
          {cambio && (
            <span className={`inline-flex items-center gap-1 font-medium ${principal ? "text-white/80" : tono(cambio, masEsMalo)}`}>
              {cambio.sube !== null && <Icon nombre="flecha" className={`size-3 ${cambio.sube ? "rotate-180" : ""}`} />}
              <span aria-hidden="true">{etiquetaCambio(cambio, contra)}</span>
              <span className="sr-only">{cambio.texto}</span>
            </span>
          )}
          {nota && <span className={principal ? "text-white/80" : "text-texto-2"}>{nota}</span>}
        </div>
      </Panel>
    </Link>
  );
}
