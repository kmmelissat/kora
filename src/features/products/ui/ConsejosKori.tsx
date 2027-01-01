import type { ConsejoDeGanancia } from "@/domain";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";

const c = textos.productos.form.costoFicha.resumen.consejos;

const lista = (nombres: string[]) => new Intl.ListFormat("es", { type: "conjunction" }).format(nombres);

/** Cada consejo lleva una raya con su color: coral si hay un gasto sin anotar, violeta si hay otro precio, verde si es buena noticia. Sin íconos: el espacio es para el texto. */
const RAYA = {
  faltan: "bg-estado-error-texto",
  precio: "bg-primary",
  recuperas: "bg-estado-ok-texto",
} as const;

/**
 * Lo que Kori avisa dentro de «Cuánto ganas». Cada fila sale de lo que la persona escribió y, si hay algo que hacer, trae su
 * botón (por ahora, poner el precio sugerido).
 */
export function ConsejosKori({
  consejos,
  etiquetaRubro,
  onUsarPrecio,
}: {
  consejos: readonly ConsejoDeGanancia[];
  etiquetaRubro: (clave: string) => string;
  onUsarPrecio: (centavos: number) => void;
}) {
  if (!consejos.length) return null;
  return (
    <div className="flex flex-col gap-2 border-t border-linea pt-3">
      <h3 className="text-sm font-semibold">{c.titulo}</h3>
      <ul className="flex flex-col gap-2.5">
        {consejos.map((x) => {
          const texto =
            x.tipo === "faltan"
              ? c.faltan(lista(x.rubros.map((k) => etiquetaRubro(k).toLowerCase())))
              : x.tipo === "precio"
                ? c.precio(formatearDolares(x.sugerido), formatearDolares(x.ganancia), x.margen)
                : c.recuperas(x.ventas, x.unidades);
          return (
            <li key={x.tipo} className="flex items-center gap-2.5">
              <span aria-hidden="true" className={`w-1 self-stretch shrink-0 rounded-full ${RAYA[x.tipo]}`} />
              <p className="min-w-0 flex-1 text-sm leading-snug">{texto}</p>
              {x.tipo === "precio" && (
                <button
                  type="button"
                  onClick={() => onUsarPrecio(x.sugerido)}
                  className="shrink-0 rounded-full border border-linea-fuerte bg-superficie px-3 py-1.5 text-sm font-semibold hover:bg-superficie-2 active:bg-superficie-3"
                >
                  {c.usarPrecio}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
