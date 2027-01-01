import { listarCategorias } from "@/features/categories/repositorio";
import { ruta } from "@/lib/ruta";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/nav/PageHeader";
import { aDolares } from "@/domain/index";
import { guardarProducto } from "@/features/products/actions/guardar";
import { fotosDelGrupo } from "@/features/products/fotosVariantes";
import {
  listarGrupo,
  listarProductos,
  obtenerInfoExtra,
  obtenerProducto,
  opcionesDeVariante,
} from "@/features/products/repositorio";
import { listarMateriales, recetaDe } from "@/features/products/repositorioMateriales";
import { valoresDeFichaVenta } from "@/features/products/fichaVenta";
import { obtenerFichaVenta } from "@/features/products/repositorioFichaVenta";
import { valoresDeFichaTienda } from "@/features/products/fichaTienda";
import { obtenerFichaTienda, sugerenciasDeOrganizacion } from "@/features/products/repositorioFichaTienda";
import { NuevoProductoForm } from "@/features/products/ui/NuevoProductoForm";
import { nombreBase } from "@/domain";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

const t = textos.productos.editar;

export const metadata: Metadata = { title: t.titulo };

export default async function EditarProductoPage({ params }: PageProps<"/productos/[codigo]/editar">) {
  const { codigo } = await params;
  return (
    <>
      <PageHeader
        titulo={t.titulo}
        descripcion={t.descripcion}
        volver={{ href: ruta(`/productos/${codigo}`), etiqueta: t.volver }}
      />
      <Formulario params={params} />
    </>
  );
}

async function Formulario({ params }: Pick<PageProps<"/productos/[codigo]/editar">, "params">) {
  const codigo = Number((await params).codigo);
  if (!Number.isInteger(codigo)) notFound();

  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) notFound();
  const p = await obtenerProducto(supabase, negocio.id, codigo, true);
  if (!p) notFound();

  const conVariante = p.grupo !== null && p.variante !== null;
  const [existentes, extra, ficha, { ficha: fichaTienda }, [miembros, nombresDeVariante], materiales, receta] = await Promise.all([
    // Lo que ya usó, para completar categoría y marca mientras escribe
    listarProductos(supabase, negocio.id, false),
    obtenerInfoExtra(supabase, p.id),
    obtenerFichaVenta(supabase, p.id),
    obtenerFichaTienda(supabase, p.id),
    // Con variantes se editan todas juntas, en el mismo editor que al crear
    conVariante
      ? listarGrupo(supabase, negocio.id, p.grupo!, true).then(async (m) => [m, m.length ? await opcionesDeVariante(supabase, m[0].id) : []] as const)
      : ([[], []] as const),
    listarMateriales(supabase, negocio.id),
    conVariante ? null : recetaDe(supabase, p.id),
  ]);
  const unicos = (valores: (string | null)[]) => [...new Set(valores.filter((x): x is string => !!x?.trim()))].sort();
  const sugerencias = { marcas: unicos(existentes.map((x) => x.marca)), categorias: (await listarCategorias(supabase, negocio.id)).map((c) => c.nombre), ...(await sugerenciasDeOrganizacion(supabase, negocio.id)) };
  const dolares = (c: number | undefined) => (c === undefined ? "" : String(aDolares(c)));
  // Arriba va la galería: todas las fotos de todas las variantes; cada variante conserva las que tiene
  const fotosProducto = conVariante ? fotosDelGrupo(miembros).fotos : p.fotos;
  // El código propio y el de barras de cada variante (se leen aparte: sin el SQL del SKU quedan vacíos)
  const codigosDe = new Map<string, { sku: string; barras: string }>();
  if (conVariante && miembros.length) {
    const { data } = await supabase.from("producto").select("id, sku, codigo_barras").in("id", miembros.map((m) => m.id));
    for (const x of data ?? []) codigosDe.set(x.id, { sku: x.sku ?? "", barras: x.codigo_barras ?? "" });
  }
  const variantes = conVariante
    ? {
        nombres: [...nombresDeVariante],
        filas: miembros.map((m) => ({
          etiqueta: m.variante ?? m.nombre,
          id: m.id,
          precio: dolares(m.precio),
          cantidad: String(m.cantidad),
          compra: dolares(m.desglose?.compra),
          fotos: m.fotos,
          comprometidas: m.apartadas + m.vendidas,
          sku: codigosDe.get(m.id)?.sku ?? "",
          barras: codigosDe.get(m.id)?.barras ?? "",
        })),
      }
    : null;
  const inicial: Record<string, string> = {
    nombre: conVariante ? nombreBase(p.nombre, p.variante) : p.nombre,
    variante: p.variante ?? "",
    precio: dolares(p.precio),
    cantidad: String(p.cantidad),
    categoria: p.categoria ?? "",
    marca: p.marca ?? "",
    descripcion: p.descripcion ?? "",
    condicion: p.condicion,
    compra: dolares(p.desglose?.compra),
    envio: dolares(p.desglose?.envio),
    importacion: dolares(p.desglose?.importacion),
    mano_obra: dolares(p.desglose?.mano_obra),
    otro: dolares(p.desglose?.otro),
    detalles: JSON.stringify(extra.detalles),
    estado_detalle: extra.estadoDetalle ?? "",
    precio_anterior: dolares(extra.precioAnterior ?? undefined),
    ...valoresDeFichaVenta(ficha),
    ...valoresDeFichaTienda(fichaTienda),
  };

  return (
    <NuevoProductoForm
      negocioId={negocio.id}
      tienda={{ slug: negocio.slug, nombre: negocio.nombre, activa: negocio.vitrinaActiva }}
      inicial={inicial}
      sugerencias={sugerencias}
      actividad={negocio.actividad}
      materiales={materiales}
      receta={receta}
      modo={{
        tipo: "editar",
        codigo: p.codigo,
        id: p.id,
        conVariante,
        fotos: fotosProducto,
        variantes,
        accion: guardarProducto.bind(null, p.codigo),
      }}
    />
  );
}
