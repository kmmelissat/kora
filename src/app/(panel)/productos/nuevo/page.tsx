import { listarCategorias } from "@/features/categories/repositorio";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { valoresParaCopiar } from "@/features/products/copiarProducto";
import { cuentasDelNegocio, tarjetasDelNegocio } from "@/features/gestion/repositorio";
import { listarProductos, obtenerProducto } from "@/features/products/repositorio";
import { sugerenciasDeOrganizacion } from "@/features/products/repositorioFichaTienda";
import { listarMateriales, recetaDe } from "@/features/products/repositorioMateriales";
import { AvisoCreado } from "@/features/products/ui/AvisoCreado";
import { NuevoProductoForm } from "@/features/products/ui/NuevoProductoForm";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

export const metadata: Metadata = { title: textos.productos.form.titulo };

export default function NuevoProductoPage({ searchParams }: PageProps<"/productos/nuevo">) {
  return (
    <>
      <AvisoCreado />
      <Formulario searchParams={searchParams} />
    </>
  );
}

async function Formulario({ searchParams }: Pick<PageProps<"/productos/nuevo">, "searchParams">) {
  const { copiar: copiarParam, como } = await searchParams;
  const copiar = Number(copiarParam);
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();

  // "Otra igual": arranca con los datos de un producto que ya existe. Si no existe, el formulario sale vacío.
  const original =
    Number.isInteger(copiar) && copiar > 0
      ? await obtenerProducto(supabase, negocio.id, copiar, negocio.puedeGestionar)
      : null;

  // Lo que ya usó, para completar categoría y marca mientras escribe
  const existentes = await listarProductos(supabase, negocio.id, false);
  const unicos = (valores: (string | null)[]) => [...new Set(valores.filter((x): x is string => !!x?.trim()))].sort();
  const sugerencias = { marcas: unicos(existentes.map((p) => p.marca)), categorias: (await listarCategorias(supabase, negocio.id)).map((c) => c.nombre), ...(await sugerenciasDeOrganizacion(supabase, negocio.id)) };

  return (
    <>
      <h1 className="sr-only">{textos.productos.form.titulo}</h1>
      <div className="flex flex-col gap-4">
        {original && (
          <p className="max-w-xl rounded-xl bg-estado-aviso-fondo px-4 py-3 text-sm text-estado-aviso-texto">
            {textos.productos.copiar.aviso(original.nombre)}
          </p>
        )}
        <NuevoProductoForm negocioId={negocio.id} tienda={{ slug: negocio.slug, nombre: negocio.nombre, activa: negocio.vitrinaActiva }} inicial={original ? valoresParaCopiar(original) : undefined} sugerencias={sugerencias} existentes={existentes.map((x) => ({ codigo: x.codigo, nombre: x.nombre, disponibles: x.disponibles }))} primero={existentes.length === 0} actividad={negocio.actividad} materiales={await listarMateriales(supabase, negocio.id)} receta={original && !original.grupo ? await recetaDe(supabase, original.id) : null} cuentas={await cuentasDelNegocio(supabase, negocio.id)} tarjetas={await tarjetasDelNegocio(supabase, negocio.id)} costoInicial={como === "preparo" || (como === undefined && !original && negocio.actividad === "produzco") ? "tanda" : undefined} />
      </div>
    </>
  );
}
