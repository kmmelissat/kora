import { InfoKora } from "@/components/ui/InfoKora";
import { Icon } from "@/components/ui/Icon";
import { PoseKori } from "@/components/ui/PoseKori";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import type { ResumenInventario as Resumen } from "../filtro";
import { porcentaje } from "@/domain";

const t = textos.productos.inventario;

const pildora =
  "inline-flex min-h-11 items-center gap-1.5 rounded-full bg-foreground px-4 text-sm font-semibold text-background transition-opacity hover:opacity-85 md:min-h-10";

const conSigno = (n: number) => (n < 0 ? `−${formatearDolares(-n)}` : formatearDolares(n));

/**
 * Arriba de la lista, dos tarjetas: la lima dice cuánto te quedaría si vendes todo (con Kori chiquito y, debajo, lo que
 * falta completar: costos y fotos) y la de tinta dice cuánto hay que reponer, con un botón que filtra la lista.
 */
export function ResumenInventario({
  resumen,
  acabando,
  agotados,
  sinFoto,
  verAcabando,
  verAgotados,
  verSinCosto,
  verSinFoto,
}: {
  resumen: Resumen;
  acabando: number;
  agotados: number;
  sinFoto: number;
  verAcabando: () => void;
  verAgotados: () => void;
  verSinCosto: () => void;
  verSinFoto: () => void;
}) {
  const { unidades, productos, valorVenta, valorCosto, ventaConCosto, gananciaPotencial, sinCosto } = resumen;
  const veCostos = valorCosto !== null && ventaConCosto !== null && gananciaPotencial !== null;
  const margen = veCostos ? porcentaje(gananciaPotencial, ventaConCosto) : null;
  const porReponer = acabando + agotados;
  const faltaCosto = veCostos && sinCosto > 0;

  return (
    <section aria-label={t.titulo} className="grid gap-3 md:grid-cols-[1.6fr_1fr] md:gap-4">
      <div className="relative flex min-h-48 flex-col gap-3 overflow-hidden rounded-tarjeta bg-accent p-5 text-accent-foreground dark:border dark:border-linea dark:bg-superficie dark:text-foreground md:p-6">
        <div className="flex items-center gap-1.5 font-semibold">
          {veCostos ? t.teDejarian : t.valen}
          {veCostos && (
            <InfoKora etiqueta={t.infoEtiqueta}>
              <p className="font-medium">{t.infoTitulo}</p>
              <ul className="mt-2 flex flex-col gap-1.5 text-texto-2">
                <li>{`${t.entran}: ${formatearDolares(valorVenta)}`}</li>
                <li>{`${t.costo}: ${formatearDolares(valorCosto)}`}</li>
                <li>{t.infoGanancia}</li>
                <li>{t.infoMargen}</li>
              </ul>
            </InfoKora>
          )}
        </div>
        <p className={`font-heading text-5xl leading-none tabular-nums tracking-normal md:text-6xl ${veCostos && gananciaPotencial < 0 ? "text-error" : ""}`}>
          {veCostos ? conSigno(gananciaPotencial) : formatearDolares(valorVenta)}
        </p>
        <p className="max-w-sm text-sm">
          {t.resumen(unidades, productos)}
          {margen !== null && (
            <>
              {" "}
              · <b className="font-semibold">{t.margenCorto(margen)}</b>
            </>
          )}
        </p>
        {(faltaCosto || sinFoto > 0) && (
          <div className="mt-auto flex flex-wrap gap-2 pr-24 md:pr-32">
            {faltaCosto && (
              <button type="button" onClick={verSinCosto} className={pildora}>
                <Icon nombre="mas" className="size-4" />
                {t.sinCostoChip}
              </button>
            )}
            {sinFoto > 0 && (
              <button type="button" onClick={verSinFoto} className={pildora}>
                <Icon nombre="camara" className="size-4" />
                {t.sinFoto(sinFoto)}
              </button>
            )}
          </div>
        )}
        <PoseKori nombre="thumbsup" className="pointer-events-none absolute -bottom-1 right-3 w-20 rotate-3 md:right-5 md:w-28" />
      </div>

      <div className="flex min-h-48 flex-col gap-2 rounded-tarjeta bg-tinta-12 p-5 text-white dark:border dark:border-linea md:p-6">
        <p className="text-sm text-tinta-6">{t.porReponer}</p>
        {porReponer > 0 ? (
          <>
            <p className="font-heading text-5xl leading-none tabular-nums tracking-normal text-lima-9">{porReponer}</p>
            <p className="font-medium">
              {acabando > 0 ? t.seAcabando(acabando) : t.seAgotaron(agotados)}
              {acabando > 0 && agotados > 0 && <span className="block text-sm font-normal text-tinta-6">{t.yAgotados(agotados)}</span>}
            </p>
            <button
              type="button"
              onClick={acabando > 0 ? verAcabando : verAgotados}
              className="mt-auto inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-white px-5 font-semibold text-tinta-12 transition-opacity hover:opacity-90"
            >
              {t.verCuales}
              <Icon nombre="adelante" className="size-4" />
            </button>
          </>
        ) : (
          <p className="mt-auto flex items-center gap-2 text-lg font-semibold text-lima-9">
            <Icon nombre="check" className="size-5" />
            {t.todoBien}
          </p>
        )}
      </div>
    </section>
  );
}
