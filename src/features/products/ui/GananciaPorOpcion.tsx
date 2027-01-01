import { TarjetaKori } from "./TarjetaKori";
import type { ResumenPorOpcion } from "@/domain";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";

const t = textos.productos.form;
const c = t.costoFicha;

/** Cuánto deja un producto con variantes: el rango entre sus opciones. Va fija a la derecha, como la de un producto simple. */
export function GananciaPorOpcion({ resumen }: { resumen: ResumenPorOpcion | null }) {
  const r = c.porOpcion;
  if (!resumen) return <TarjetaKori pose="saluda" frase={r.vacio} />;
  const perdes = resumen.ganaDesde < 0;
  const dinero = (a: number, b: number) => r.rango(formatearDolares(a), formatearDolares(b));
  const frase = resumen.hayPerdida
    ? r.lectura.pierde
    : resumen.ganaDesde === resumen.ganaHasta
      ? r.lectura.una(formatearDolares(resumen.ganaDesde))
      : r.lectura.entre(formatearDolares(resumen.ganaDesde), formatearDolares(resumen.ganaHasta));
  return (
    <TarjetaKori pose={resumen.hayPerdida ? "thumbsup" : "saluda"} frase={frase} brillo={resumen.hayPerdida ? "pierde" : "bien"}>
      <p className="text-sm text-texto-2">{resumen.conCosto === resumen.total ? r.todas(resumen.total) : r.algunas(resumen.conCosto, resumen.total)}</p>
      <dl className="flex flex-col gap-1.5 text-sm">
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-texto-2">{c.resumen.precio}</dt>
          <dd className="font-semibold tabular-nums">{dinero(resumen.precioDesde, resumen.precioHasta)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-texto-2">{c.resumen.ganas}</dt>
          <dd className={`font-semibold tabular-nums ${perdes ? "text-estado-error-texto" : "text-estado-ok-texto"}`}>{dinero(resumen.ganaDesde, resumen.ganaHasta)}</dd>
        </div>
        <div className="flex items-baseline justify-between gap-3">
          <dt className="text-texto-2">{t.margenReal}</dt>
          <dd className="font-semibold tabular-nums">{r.rangoMargen(resumen.margenDesde, resumen.margenHasta)}</dd>
        </div>
      </dl>
    </TarjetaKori>
  );
}
