import { SeccionTarjeta } from "@/components/ui/SeccionTarjeta";
import { StatusChip } from "@/components/ui/StatusChip";
import { limpiarNombre, mismaCategoria, resolverNombres } from "@/features/categories/nombres";
import { textos } from "@/lib/textos";

const t = textos.categorias.importar;

type Fila = { nombre: string; productos: number; destino: { tipo: "existe"; como: string; igual: boolean } | { tipo: "nueva" } };

/** Lo que el archivo dice de categorías, una fila por nombre, contrastado con las que el negocio ya tiene */
export function resumenDeCategorias(nombresPorFila: readonly (string | null | undefined)[], existentes: readonly string[]): Fila[] {
  const resueltas = resolverNombres(nombresPorFila, existentes.map((nombre) => ({ nombre, id: nombre })));
  const filas: Fila[] = [];
  resueltas.forEach((r, i) => {
    if (r.tipo === "ninguna") return;
    const nombre = limpiarNombre(nombresPorFila[i]);
    const previa = filas.find((f) => mismaCategoria(f.nombre, nombre));
    if (previa) {
      previa.productos += 1;
      return;
    }
    filas.push({
      nombre,
      productos: 1,
      destino: r.tipo === "existe" ? { tipo: "existe", como: r.nombre, igual: r.nombre === nombre } : { tipo: "nueva" },
    });
  });
  return filas;
}

/**
 * «Categorías del archivo»: para cada una, si ya existe, si se junta con una parecida o si se crea. Las nuevas se crean
 * solo si la persona lo deja marcado; si no, esos productos se importan sin categoría.
 */
export function CategoriasDelArchivo({
  filas,
  crear,
  alCambiar,
}: {
  filas: Fila[];
  crear: boolean;
  alCambiar: (crear: boolean) => void;
}) {
  if (!filas.length) return null;
  const hayNuevas = filas.some((f) => f.destino.tipo === "nueva");
  return (
    <SeccionTarjeta titulo={t.titulo} ayuda={t.ayuda}>
      <ul className="-mx-2 flex flex-col divide-y divide-linea">
        {filas.map((f) => (
          <li key={f.nombre.toLowerCase()} className="flex items-center justify-between gap-3 px-2 py-2.5">
            <div className="min-w-0">
              <p className="truncate font-medium">{f.nombre}</p>
              <p className="text-sm text-texto-2">{textos.categorias.productos(f.productos)}</p>
            </div>
            {f.destino.tipo === "nueva" ? (
              <StatusChip estado={crear ? "disponible" : "pendiente"} texto={crear ? t.seCrea : textos.productos.form.categorias.sinCategoria} />
            ) : f.destino.igual ? (
              <StatusChip estado="disponible" texto={t.existe} />
            ) : (
              <StatusChip estado="disponible" texto={t.sePasaA(f.destino.como)} />
            )}
          </li>
        ))}
      </ul>
      {hayNuevas && (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-superficie-2 p-3 dark:bg-noche-3">
          <input type="checkbox" checked={crear} onChange={(e) => alCambiar(e.target.checked)} className="mt-1 size-4 accent-primary" />
          <span>
            <span className="block text-sm font-medium">{t.crearNuevas}</span>
            <span className="block text-sm text-texto-2">{t.crearNuevasAyuda}</span>
          </span>
        </label>
      )}
    </SeccionTarjeta>
  );
}
