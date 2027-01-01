import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { textos } from "@/lib/textos";
import { ImportarCsv } from "@/features/import/ui/ImportarCsv";
import { negocioActual } from "@/lib/negocio";

export const metadata: Metadata = { title: textos.productos.importar.titulo };

export default async function ImportarPage() {
  const { negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();
  return (
    <>
      <h1 className="sr-only">{textos.productos.importar.titulo}</h1>
      <ImportarCsv negocioId={negocio.id} />
    </>
  );
}
