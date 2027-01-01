"use server";

import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import {
  CAMPOS,
  crearExistentes,
  destinoDeFila,
  MAXIMO_FILAS,
  resolverVariantes,
  validarFila,
  type FilaImportable,
  type Mapeo,
  type ProductoConCodigo,
} from "../mapeo";
import { listarCategorias, resolverCategorias } from "@/features/categories/repositorio";
import { resolverNombres } from "@/features/categories/nombres";
import {
  actualizarImportados,
  deshacerImportacion,
  guardarExtrasImportados,
  importarProductos,
  productosConCodigo,
} from "@/features/products/repositorio";
import { esRutaFoto } from "@/lib/fotos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

const t = textos.productos.importar;

export type ResultadoImportar =
  | {
      ok: true;
      /** Null si el archivo solo actualizó productos que ya existían (no hay nada que deshacer) */
      importacionId: string | null;
      creados: number;
      actualizados: number;
      saltadas: number;
      conFoto: number;
      /** Las categorías del archivo que no existían y se crearon */
      categoriasCreadas: string[];
      /** Las categorías del archivo que no existían y no se crearon: sus productos quedaron sin categoría */
      sinCategoria: string[];
    }
  | { ok: false; error: string };

// Se vuelve a validar todo en el servidor: lo que mandó el navegador no se toma por bueno.
export async function importarCsv(
  archivo: string,
  mapeo: Mapeo,
  filas: string[][],
  /** Una ruta de foto (o null) por fila del archivo, en el mismo orden que `filas`. */
  fotos: (string | null)[] = [],
  /** Las filas con el código propio de un producto que ya existe lo actualizan en vez de saltarse */
  actualizar = false,
  /** Las categorías del archivo que el negocio no tiene se crean; si no, esos productos quedan sin categoría */
  crearCategorias = true,
): Promise<ResultadoImportar> {
  if (filas.length > MAXIMO_FILAS) return { ok: false, error: t.errorLimite(MAXIMO_FILAS) };

  const mapeoLimpio: Mapeo = {};
  for (const campo of CAMPOS) {
    const indice = mapeo[campo];
    if (Number.isInteger(indice) && indice! >= 0) mapeoLimpio[campo] = indice;
  }

  const { supabase, negocio } = await negocioActual();

  const buenas: FilaImportable[] = [];
  resolverVariantes(filas.map((celdas) => validarFila(celdas, mapeoLimpio))).forEach((r, i) => {
    if (!r.ok) return;
    const foto = fotos[i];
    buenas.push(esRutaFoto(foto, negocio.id) ? { ...r.fila, fotos: [foto] } : r.fila);
  });
  if (!buenas.length) return { ok: false, error: t.errorVacio };

  // Qué hace cada fila con lo que el negocio ya tiene: se crea, actualiza al que tiene ese código propio, o se deja fuera
  const existentes = crearExistentes(await productosConCodigo(supabase, negocio.id));
  const nuevas: FilaImportable[] = [];
  const aActualizar: { id: string; fila: FilaImportable; categoriaId: string | null }[] = [];
  for (const f of buenas) {
    const d = destinoDeFila(f, existentes, actualizar);
    if (d.tipo === "crear") nuevas.push(f);
    else if (d.tipo === "actualizar") aActualizar.push({ id: d.id, fila: f, categoriaId: null });
  }
  if (!nuevas.length && !aActualizar.length) return { ok: false, error: t.errorVacio };

  // Lo que dice el archivo ("Cases", "Protectores") se junta con la categoría del negocio que se le parece (sin mirar
  // mayúsculas ni plural); la que no existe se crea, si la persona lo dejó marcado, o el producto queda sin categoría.
  const nombresDelArchivo = [...nuevas, ...aActualizar.map((a) => a.fila)].map((f) => f.categoria);
  const porCrear = [
    ...new Set(
      resolverNombres(nombresDelArchivo, await listarCategorias(supabase, negocio.id)).flatMap((r) => (r.tipo === "nueva" ? [r.nombre] : [])),
    ),
  ];
  const idsDeCategoria = await resolverCategorias(supabase, negocio.id, nombresDelArchivo, { crear: crearCategorias });
  const categoriasCreadas = crearCategorias ? porCrear : [];
  const sinCategoria = crearCategorias ? [] : porCrear;
  const idsNuevas = idsDeCategoria.slice(0, nuevas.length);
  aActualizar.forEach((a, i) => (a.categoriaId = idsDeCategoria[nuevas.length + i]));

  let importacionId: string | null = null;
  if (nuevas.length) {
    const r = await importarProductos(supabase, negocio.id, archivo, mapeoLimpio, nuevas);
    if (!r.ok) return { ok: false, error: r.error === "sin_permiso" ? t.errorPermiso : t.errorGeneral };
    importacionId = r.valor;
    // La función de la base no recibe los códigos ni la categoría: se guardan enseguida, emparejados por orden
    if (!(await guardarExtrasImportados(supabase, importacionId, nuevas, idsNuevas))) return { ok: false, error: t.errorCodigos };
  }
  const actualizados = aActualizar.length ? await actualizarImportados(supabase, negocio.id, aActualizar, mapeoLimpio) : 0;

  await rastrearAccion("productos_importados", { creados: nuevas.length, actualizados, saltadas: filas.length - nuevas.length - actualizados });
  revalidatePath("/", "layout");
  return {
    ok: true,
    importacionId,
    creados: nuevas.length,
    actualizados,
    saltadas: filas.length - nuevas.length - actualizados,
    conFoto: nuevas.filter((f) => f.fotos?.length).length,
    categoriasCreadas,
    sinCategoria,
  };
}

export async function deshacerImportacionAction(
  importacionId: string,
): Promise<{ ok: true; quitados: number } | { ok: false; error: string }> {
  const { supabase } = await negocioActual();
  const r = await deshacerImportacion(supabase, importacionId);
  if (!r.ok) return { ok: false, error: r.error === "sin_permiso" ? t.errorPermiso : t.errorGeneral };
  revalidatePath("/", "layout");
  return { ok: true, quitados: r.valor };
}

/** Los nombres de las categorías que el negocio ya tiene: la pantalla los usa para mostrar cuáles del archivo son nuevas. */
export async function revisarCategorias(): Promise<string[]> {
  const { supabase, negocio } = await negocioActual();
  return (await listarCategorias(supabase, negocio.id)).map((c) => c.nombre);
}

/** Los productos que el negocio ya tiene con código propio o de barras: la pantalla los usa para marcar cada fila antes de importar. */
export async function revisarCodigos(): Promise<ProductoConCodigo[]> {
  const { supabase, negocio } = await negocioActual();
  return productosConCodigo(supabase, negocio.id);
}
