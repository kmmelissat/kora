import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listarCategorias, obtenerRubro, productosPorCategoria } from "@/features/categories/repositorio";
import { ListaCategorias } from "@/features/categories/ui/ListaCategorias";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

export const metadata: Metadata = { title: textos.categorias.titulo };

export default async function CategoriasPage() {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();
  const [categorias, conteo, rubro] = await Promise.all([
    listarCategorias(supabase, negocio.id),
    productosPorCategoria(supabase, negocio.id),
    obtenerRubro(supabase, negocio.id),
  ]);
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-4">
      <h1 className="sr-only">{textos.categorias.titulo}</h1>
      <ListaCategorias filas={categorias.map((c) => ({ ...c, productos: conteo.get(c.id) ?? 0 }))} rubro={rubro} />
    </div>
  );
}
