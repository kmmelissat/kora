import { normalizarTexto } from "@/domain";
import { categoriaPorTexto, type RubroId } from "@/features/catalog/rubros";

export const MAX_NOMBRE_CATEGORIA = 40;

/** El nombre como se guarda: sin espacios de más y de hasta 40 letras. */
export const limpiarNombre = (texto: string | null | undefined): string =>
  (texto ?? "").trim().replace(/\s+/g, " ").slice(0, MAX_NOMBRE_CATEGORIA).trim();

/** Las formas en que se puede escribir el mismo nombre: sin tildes ni mayúsculas, y en singular o plural («Case», «Cases»). */
function formas(nombre: string): Set<string> {
  const n = normalizarTexto(limpiarNombre(nombre));
  const salida = new Set([n]);
  if (n.length > 3 && n.endsWith("s")) salida.add(n.slice(0, -1));
  if (n.length > 4 && n.endsWith("es")) salida.add(n.slice(0, -2));
  return salida;
}

/** Dos nombres que son la misma categoría aunque se escriban distinto («cases» y «Cases», «Protector» y «Protectores»). */
export function mismaCategoria(a: string, b: string): boolean {
  const fa = formas(a);
  for (const f of formas(b)) if (fa.has(f)) return true;
  return false;
}

export type CategoriaBasica = { id: string; nombre: string };

export type Resolucion =
  | { tipo: "existe"; nombre: string; id: string }
  | { tipo: "nueva"; nombre: string }
  | { tipo: "ninguna" };

/**
 * Qué pasa con cada nombre que trae un archivo o escribe alguien: ya existe (con su nombre de siempre), se crea, o no hay
 * nombre. Los nombres que se repiten entre ellos (escritos distinto) cuentan como la misma categoría nueva: gana el primero.
 */
export function resolverNombres(nombres: readonly (string | null | undefined)[], existentes: readonly CategoriaBasica[]): Resolucion[] {
  const nuevas: string[] = [];
  return nombres.map((crudo) => {
    const nombre = limpiarNombre(crudo);
    if (!nombre) return { tipo: "ninguna" } as const;
    const ya = existentes.find((e) => mismaCategoria(e.nombre, nombre));
    if (ya) return { tipo: "existe", nombre: ya.nombre, id: ya.id } as const;
    const igual = nuevas.find((n) => mismaCategoria(n, nombre));
    if (igual) return { tipo: "nueva", nombre: igual } as const;
    nuevas.push(nombre);
    return { tipo: "nueva", nombre } as const;
  });
}

/** La categoría de Explorar que Kora propone para una categoría propia, por su nombre; null si no reconoce ninguna. */
export const proponerExplorar = (nombre: string, rubro?: RubroId | null, soloRubro = false): string | null =>
  categoriaPorTexto(nombre, rubro, soloRubro)?.nombre ?? null;
