import type { Route } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";
import { etiquetaCambio, type Cambio } from "./CifraPeriodo";

const t = textos.inicio;

/** Sobre el fondo tinta: lo bueno en lima, lo malo en un rojo claro. En los gastos, que suban es lo malo. */
function claseCambio(cambio: Cambio, masEsMalo: boolean): string {
  if (cambio.sube === null) return "text-tinta-6";
  return cambio.sube !== masEsMalo ? "text-lima-9" : "text-peligro-6";
}

function Delta({ cambio, contra, masEsMalo = false }: { cambio: Cambio | null; contra: string; masEsMalo?: boolean }) {
  if (!cambio) return null;
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium ${claseCambio(cambio, masEsMalo)}`}>
      {cambio.sube !== null && <Icon nombre="flecha" className={`size-3 ${cambio.sube ? "rotate-180" : ""}`} />}
      <span aria-hidden="true">{etiquetaCambio(cambio, contra)}</span>
      <span className="sr-only">{cambio.texto}</span>
    </span>
  );
}

/** La línea del periodo, a la derecha de la cifra, en lima con un relleno que se desvanece. Es un adorno: los números están en el gráfico. */
function Linea({ puntos }: { puntos: number[] }) {
  const min = Math.min(...puntos);
  const alto = Math.max(...puntos) - min;
  if (puntos.length < 2 || !alto) return null;
  const xy = puntos.map((v, i) => [(i / (puntos.length - 1)) * 136, 120 - ((v - min) / alto) * 100] as const);
  const linea = xy.map(([x, y]) => `${x},${y}`).join(" ");
  return (
    <svg aria-hidden="true" viewBox="0 0 136 128" className="pointer-events-none absolute top-6 right-6 hidden h-24 w-36 sm:block">
      <defs>
        <linearGradient id="hero-area" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#c8f169" stopOpacity="0.28" />
          <stop offset="1" stopColor="#c8f169" stopOpacity="0" />
        </linearGradient>
      </defs>
      <polygon points={`0,128 ${linea} 136,128`} fill="url(#hero-area)" />
      <polyline points={linea} fill="none" stroke="#c8f169" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Estadistica<T extends string>({ etiqueta, valor, cambio, contra, masEsMalo, href }: { etiqueta: string; valor: string | number; cambio: Cambio | null; contra: string; masEsMalo?: boolean; href: Route<T> }) {
  return (
    <Link href={href} className="group min-w-0 border-white/15 px-4 first:pl-0 not-first:border-l max-sm:basis-1/2 max-sm:py-2 max-sm:nth-3:border-l-0 max-sm:nth-3:pl-0">
      <span className="block text-[13px] text-tinta-6">{etiqueta}</span>
      <b className="block truncate text-xl font-semibold tracking-tight group-hover:underline">{valor}</b>
      <Delta cambio={cambio} contra={contra} masEsMalo={masEsMalo} />
    </Link>
  );
}

/**
 * La cifra que manda en Inicio: la ganancia del periodo, grande, sobre la tarjeta tinta con degradado (el único degradado
 * de la pantalla), y debajo lo que la compone. Si todavía no hay movimientos, la cifra sigue en $0.00 y dice qué va a pasar.
 */
export function HeroGanancia({
  periodo,
  valor,
  cambio,
  contra,
  nota,
  tendencia,
  vacio,
  ingresos,
  egresos,
  pedidos,
}: {
  periodo: string;
  valor: string;
  cambio: Cambio | null;
  contra: string;
  nota?: string;
  tendencia?: number[];
  vacio: boolean;
  ingresos: { valor: string; cambio: Cambio | null };
  egresos: { valor: string; cambio: Cambio | null };
  pedidos: { valor: number; cambio: Cambio | null };
}) {
  return (
    <section aria-label={t.heroGanancia(periodo)} className="bg-hero relative flex flex-col overflow-hidden rounded-tarjeta p-5 text-white md:p-6">
      {tendencia && <Linea puntos={tendencia} />}
      <p className="text-xs font-medium tracking-[0.09em] text-tinta-6 uppercase">{t.heroGanancia(periodo)}</p>
      <Link href="/balance" className="mt-1 block w-fit text-[52px] leading-[1.05] font-semibold tracking-[-0.035em] sm:text-[64px] md:text-[72px]">
        {valor}
      </Link>
      {vacio ? (
        <p className="mt-1.5 max-w-sm text-sm text-tinta-5">{t.heroVacioTexto}</p>
      ) : (
        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm">
          <Delta cambio={cambio} contra={contra} />
          {nota && <span className="text-tinta-6">{nota}</span>}
        </p>
      )}
      <div className="mt-auto flex flex-wrap items-start pt-8">
        <Estadistica etiqueta={t.heroIngresos} valor={ingresos.valor} cambio={vacio ? null : ingresos.cambio} contra={contra} href="/balance" />
        <Estadistica etiqueta={t.heroEgresos} valor={egresos.valor} cambio={vacio ? null : egresos.cambio} contra={contra} masEsMalo href="/movimientos" />
        <Estadistica etiqueta={t.heroPedidos} valor={pedidos.valor} cambio={vacio ? null : pedidos.cambio} contra={contra} href="/pedidos" />
      </div>
    </section>
  );
}
