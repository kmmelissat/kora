import { PoseKori } from "@/components/ui/PoseKori";
import { MES_EJEMPLO, RANKING_EJEMPLO } from "@/domain/gananciaEjemplo";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";

const t = textos.acceso.vista;

/** Los colores de la marca como un degradado de manchas: lima de base, violeta y turquesa abajo, celeste arriba. Encima, grano. */
const mancha = (color: string, tamano: string, lugar: string, fuerza: number) =>
  `radial-gradient(${tamano} at ${lugar}, color-mix(in srgb, var(--color-${color}) ${fuerza}%, transparent), transparent 70%)`;
const fondo = {
  backgroundImage: [
    mancha("violeta-9", "75% 60%", "0% 100%", 85),
    mancha("turquesa-9", "70% 55%", "100% 90%", 75),
    mancha("celeste-9", "70% 50%", "100% 0%", 70),
    mancha("lima-2", "50% 35%", "30% 15%", 80),
    "linear-gradient(var(--color-lima-9), var(--color-lima-9))",
  ].join(", "),
};
const grano =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

/**
 * El panel de la derecha de las pantallas de acceso: la promesa de Kora en una frase grande sobre un degradado de manchas con los colores de la marca y grano,
 * y una tarjeta clara con datos de ejemplo. Kori solo firma en la esquina de la tarjeta.
 */
export function PanelVisual() {
  const mejor = RANKING_EJEMPLO[0];
  return (
    <div aria-hidden="true" style={fondo} className="relative hidden flex-col md:order-first justify-between overflow-hidden rounded-[28px] p-8 md:flex lg:p-10">
      <span className="pointer-events-none absolute inset-0 opacity-[0.25] mix-blend-overlay" style={{ backgroundImage: grano }} />

      <p className="relative font-heading text-4xl leading-[1.05] tracking-tight text-tinta-12 lg:text-5xl">
        {t.linea1}
        <span className="mt-1 block pl-8 text-white lg:pl-12">{t.linea2}</span>
      </p>

      <div className="relative flex w-full max-w-xs flex-col gap-6 rounded-3xl bg-white p-5 text-tinta-12">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-heading text-3xl tracking-tight">{formatearDolares(MES_EJEMPLO.ganancia)}</p>
            <p className="text-sm text-texto-2">{t.gananciaTitulo}</p>
          </div>
          <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-tinta-12">
            <PoseKori nombre="moneda" className="w-8" />
          </span>
        </div>
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="text-sm font-medium">{mejor.producto}</p>
            <p className="text-sm text-texto-2">{t.mejorProducto}</p>
          </div>
          <p className="font-medium">{formatearDolares(mejor.ganancia)}</p>
        </div>
      </div>
    </div>
  );
}
