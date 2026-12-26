import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cuentasDelNegocio, tarjetasDelNegocio } from "@/features/gestion/repositorio";
import { existenciasDeMateriales, listarMateriales } from "@/features/products/repositorioMateriales";
import { MaterialesLista } from "@/features/products/ui/MaterialesLista";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

export const metadata: Metadata = { title: textos.productos.materiales.titulo };

export default async function MaterialesPage() {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();
  const materiales = await listarMateriales(supabase, negocio.id);
  return (
    <>
      <h1 className="sr-only">{textos.productos.materiales.titulo}</h1>
      <MaterialesLista materiales={materiales} existencias={Object.fromEntries(await existenciasDeMateriales(supabase, negocio.id))} cuentas={await cuentasDelNegocio(supabase, negocio.id)} tarjetas={await tarjetasDelNegocio(supabase, negocio.id)} />
    </>
  );
}
