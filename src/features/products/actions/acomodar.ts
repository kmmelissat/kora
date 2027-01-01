"use server";

import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { resolverCategorias } from "@/features/categories/repositorio";
import { categoriaPorTexto } from "@/features/catalog/rubros";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { asignarCategoria, listarProductos } from "../repositorio";

const t = textos.productos.acomodar;

/** El nombre sin lo que agrega una variante ("Blusa · Rosa" → "Blusa"). */
const nombreBase = (nombre: string) => nombre.split(" · ")[0] ?? nombre;

/**
 * Le pone categoría a los productos que no tienen: la que más se parece a su nombre (si el negocio ya tiene una así se
 * usa; si no, se crea con el nombre del catálogo) (y, si el nombre no dice
 * nada, a su descripción). Lo que no se reconoce se deja como está. Todas las variantes de un producto quedan en la misma.
 */
export async function acomodarCategorias(): Promise<{ error: string } | { acomodados: number; quedan: number }> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { error: t.errorPermiso };

  const sin = (await listarProductos(supabase, negocio.id, false)).filter((p) => !p.categoria);
  const porCategoria = new Map<string, string[]>();
  // Se cuenta por producto, no por variante
  const sinReconocer = new Set<string>();
  const acomodados = new Set<string>();
  for (const p of sin) {
    const categoria = categoriaPorTexto(nombreBase(p.nombre)) ?? categoriaPorTexto(p.descripcion);
    if (!categoria) {
      sinReconocer.add(p.grupo ?? p.id);
      continue;
    }
    acomodados.add(p.grupo ?? p.id);
    porCategoria.set(categoria.nombre, [...(porCategoria.get(categoria.nombre) ?? []), p.id]);
  }

  const nombres = [...porCategoria.keys()];
  const idsDeCategoria = await resolverCategorias(supabase, negocio.id, nombres);
  for (const [i, nombre] of nombres.entries()) {
    const id = idsDeCategoria[i];
    if (!id || !(await asignarCategoria(supabase, porCategoria.get(nombre)!, id))) return { error: t.errorGeneral };
  }
  await rastrearAccion("categorias_acomodadas");
  revalidatePath("/", "layout");
  return { acomodados: acomodados.size, quedan: sinReconocer.size };
}
