import { listarCategorias } from "@/features/categories/repositorio";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cuentasDelNegocio, tarjetasDelNegocio } from "@/features/gestion/repositorio";
import { MAXIMO_LOTE } from "@/features/products/limites";
import { LoteForm } from "@/features/products/ui/LoteForm";
import { esRutaFoto } from "@/lib/fotos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

const t = textos.productos.lote;

export const metadata: Metadata = { title: t.titulo };

export default function LotePage({ searchParams }: PageProps<"/productos/lote">) {
  return (
    <>
      <h1 className="sr-only">{t.titulo}</h1>
      <Formulario searchParams={searchParams} />
    </>
  );
}

async function Formulario({ searchParams }: Pick<PageProps<"/productos/lote">, "searchParams">) {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();

  // Las fotos que se subieron en Nuevo producto: solo las que son de este negocio
  const { fotos } = await searchParams;
  let traidas: unknown = [];
  try {
    traidas = typeof fotos === "string" ? JSON.parse(fotos) : [];
  } catch {
    traidas = [];
  }
  const fotosIniciales = Array.isArray(traidas) ? traidas.filter((r): r is string => esRutaFoto(r, negocio.id)).slice(0, MAXIMO_LOTE) : [];

  return (
    <LoteForm
      negocioId={negocio.id}
      cuentas={await cuentasDelNegocio(supabase, negocio.id)}
      tarjetas={await tarjetasDelNegocio(supabase, negocio.id)}
      fotosIniciales={fotosIniciales}
      categoriasDelNegocio={(await listarCategorias(supabase, negocio.id)).map((c) => c.nombre)}
    />
  );
}
