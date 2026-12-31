import { formatearDiaYHora, formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import type { CierrePasado } from "../repositorio";
import { TARJETA_KORA } from "@/components/ui/tarjeta";

const t = textos.caja.historial;

export function HistorialDeCaja({ cierres }: { cierres: CierrePasado[] }) {
  return (
    <section className={TARJETA_KORA}>
      <h2 className="text-base font-semibold">{t.titulo}</h2>
      {!cierres.length ? (
        <p className="mt-2 text-texto-2">{t.vacio}</p>
      ) : (
        <ul className="mt-3 flex flex-col divide-y divide-linea">
          {cierres.map((c) => (
            <li
              key={c.id}
              className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 py-3"
            >
              <div>
                <p className="font-medium">{formatearDiaYHora(c.cerradaEn)}</p>
                <p className="text-sm text-texto-2">
                  {t.esperado} {formatearDolares(c.esperado)} · {t.contado}{" "}
                  {formatearDolares(c.contado)}
                </p>
                {c.nota && <p className="text-sm text-texto-2">{c.nota}</p>}
              </div>
              <p
                className={`rounded-full px-3 py-1 text-xs font-medium ${c.diferencia === 0 ? "bg-turquesa-9 text-tinta-12" : "bg-lima-9 text-estado-aviso-texto"}`}
              >
                {c.diferencia === 0
                  ? t.cuadra
                  : `${c.diferencia > 0 ? "+" : "−"}${formatearDolares(Math.abs(c.diferencia))}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
