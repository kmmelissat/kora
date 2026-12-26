import { leerCantidad, type Centavos } from "@/domain/index";

/** Cuántas líneas puede tener una receta: más que eso ya no es una tanda de un producto. */
export const MAXIMO_LINEAS_DE_RECETA = 30;

/** Un material usado en una tanda: cuánto cuesta cada unidad suya y cuánto se usa. */
export type LineaDeReceta = { nombre: string; unidad: string; precio: Centavos; cantidad: number };

/** La receta de un producto que se hace por tandas: lo que rinde una tanda y lo que lleva. */
export type Receta = { rinde: number; lineas: LineaDeReceta[] };

/**
 * Lee la receta que manda el formulario (un JSON en un campo oculto). Si algo no cuadra devuelve null y el producto se
 * guarda igual, solo que sin receta: el costo que ya viaja en los otros campos no depende de esto.
 */
export function leerReceta(json: string | undefined): Receta | null {
  try {
    const crudo: unknown = JSON.parse(json || "null");
    if (!crudo || typeof crudo !== "object") return null;
    const { rinde, lineas } = crudo as { rinde?: unknown; lineas?: unknown };
    if (typeof rinde !== "number" || !Number.isInteger(rinde) || rinde < 1 || rinde > 100_000) return null;
    if (!Array.isArray(lineas) || lineas.length === 0 || lineas.length > MAXIMO_LINEAS_DE_RECETA) return null;
    const limpias: LineaDeReceta[] = [];
    for (const l of lineas as Record<string, unknown>[]) {
      const nombre = typeof l?.nombre === "string" ? l.nombre.trim() : "";
      const unidad = typeof l?.unidad === "string" ? l.unidad.trim() : "";
      const precio = l?.precio;
      const cantidad = typeof l?.cantidad === "number" ? leerCantidad(String(l.cantidad)) : null;
      if (!nombre || nombre.length > 80 || !unidad || unidad.length > 20) return null;
      if (typeof precio !== "number" || !Number.isInteger(precio) || precio < 0 || cantidad === null) return null;
      limpias.push({ nombre, unidad, precio, cantidad });
    }
    return { rinde, lineas: limpias };
  } catch {
    return null;
  }
}

/** Dos nombres de material son el mismo si solo cambian las mayúsculas o los espacios de los lados. */
export const claveDeMaterial = (nombre: string): string => nombre.trim().toLowerCase();
