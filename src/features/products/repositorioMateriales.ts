import type { SupabaseClient } from "@supabase/supabase-js";
import { aCentavos, aDolares, costoDeReceta, existenciaDeMaterial, leerCantidad, valorDeMaterial, type Centavos, type ConsumoDeMaterial } from "@/domain/index";
import type { Database } from "@/lib/supabase/database.types";
import { claveDeMaterial, type LineaDeReceta, type Receta } from "./receta";

type Cliente = SupabaseClient<Database>;

export type Material = { id: string; nombre: string; unidad: string; precio: Centavos; /** En cuántos productos se usa */ usos: number };

/**
 * Los materiales del negocio, en orden alfabético. Si la base todavía no tiene las tablas de materiales, la lista sale
 * vacía y las demás pantallas siguen funcionando.
 */
export async function listarMateriales(supabase: Cliente, negocioId: string): Promise<Material[]> {
  const { data, error } = await supabase
    .from("material")
    .select("id, nombre, unidad, precio, receta_material(producto_id)")
    .eq("negocio_id", negocioId)
    .order("nombre");
  if (error) return [];
  return data
    .map((m) => ({ id: m.id, nombre: m.nombre, unidad: m.unidad, precio: aCentavos(m.precio), usos: new Set(m.receta_material.map((r) => r.producto_id)).size }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
}

/** La receta de un producto (null si no tiene): lo que rinde una tanda y los materiales que lleva, con su precio de hoy. */
export async function recetaDe(supabase: Cliente, productoId: string): Promise<Receta | null> {
  const [{ data: producto }, { data: lineas, error }] = await Promise.all([
    supabase.from("producto").select("rinde").eq("id", productoId).maybeSingle(),
    supabase.from("receta_material").select("cantidad, material(nombre, unidad, precio)").eq("producto_id", productoId),
  ]);
  if (error || !producto?.rinde || !lineas?.length) return null;
  const hechas: LineaDeReceta[] = lineas.flatMap((l) =>
    l.material ? [{ nombre: l.material.nombre, unidad: l.material.unidad, precio: aCentavos(l.material.precio), cantidad: Number(l.cantidad) }] : [],
  );
  return hechas.length ? { rinde: producto.rinde, lineas: hechas } : null;
}

/**
 * Guarda la receta de un producto: los materiales que no existían se crean con el precio que se escribió (los que ya estaban
 * no se tocan: su precio se cambia en Mis materiales), y la receta anterior se reemplaza. Con `null` el producto queda sin
 * receta. Devuelve false si algo falló; el costo del producto no depende de esto, así que quien llama puede seguir.
 */
export async function guardarReceta(supabase: Cliente, negocioId: string, productoId: string, receta: Receta | null): Promise<boolean> {
  const { error: errorBorrar } = await supabase.from("receta_material").delete().eq("producto_id", productoId);
  if (errorBorrar) return false;
  if (!receta) {
    const { error } = await supabase.from("producto").update({ rinde: null }).eq("id", productoId);
    return !error;
  }

  const { data: existentes, error: errorLeer } = await supabase.from("material").select("id, nombre").eq("negocio_id", negocioId);
  if (errorLeer) return false;
  const idDe = new Map(existentes.map((m) => [claveDeMaterial(m.nombre), m.id]));

  // Si el mismo material aparece dos veces, se suman las cantidades
  const cantidades = new Map<string, number>();
  for (const l of receta.lineas) {
    let id = idDe.get(claveDeMaterial(l.nombre));
    if (!id) {
      const { data, error } = await supabase
        .from("material")
        .insert({ negocio_id: negocioId, nombre: l.nombre, unidad: l.unidad, precio: aDolares(l.precio) })
        .select("id")
        .single();
      if (error) return false;
      id = data.id;
      idDe.set(claveDeMaterial(l.nombre), id);
    }
    cantidades.set(id, (cantidades.get(id) ?? 0) + l.cantidad);
  }

  const { error: errorLineas } = await supabase
    .from("receta_material")
    .insert([...cantidades].map(([material_id, cantidad]) => ({ producto_id: productoId, negocio_id: negocioId, material_id, cantidad })));
  if (errorLineas) return false;
  const { error } = await supabase.from("producto").update({ rinde: receta.rinde }).eq("id", productoId);
  return !error;
}

export type DatosDeMaterial = { nombre: string; unidad: string; precio: Centavos };

/** Crea un material. Devuelve "repetido" si ya hay uno con ese nombre. */
export async function crearMaterial(supabase: Cliente, negocioId: string, d: DatosDeMaterial): Promise<"ok" | "repetido" | "error"> {
  const existentes = await listarMateriales(supabase, negocioId);
  if (existentes.some((m) => claveDeMaterial(m.nombre) === claveDeMaterial(d.nombre))) return "repetido";
  const { error } = await supabase.from("material").insert({ negocio_id: negocioId, nombre: d.nombre, unidad: d.unidad, precio: aDolares(d.precio) });
  return error ? "error" : "ok";
}

/**
 * Cambia un material y recalcula el costo de compra de cada producto que lo usa (materiales de la receta entre lo que
 * rinde). Devuelve a cuántos productos les cambió el costo, o null si no se pudo guardar.
 */
export async function actualizarMaterial(supabase: Cliente, negocioId: string, id: string, d: DatosDeMaterial): Promise<number | null> {
  const { error } = await supabase.from("material").update({ nombre: d.nombre, unidad: d.unidad, precio: aDolares(d.precio) }).eq("id", id).eq("negocio_id", negocioId);
  if (error) return null;
  return recalcularProductosDe(supabase, negocioId, id);
}

/** Borra un material que ningún producto usa. Devuelve false si se usa (o si falló). */
export async function eliminarMaterial(supabase: Cliente, negocioId: string, id: string): Promise<boolean> {
  const { count } = await supabase.from("receta_material").select("id", { count: "exact", head: true }).eq("material_id", id);
  if (count) return false;
  const { error } = await supabase.from("material").delete().eq("id", id).eq("negocio_id", negocioId);
  return !error;
}

/** Vuelve a sacar el costo de compra de los productos que usan un material, con los precios de hoy. */
async function recalcularProductosDe(supabase: Cliente, negocioId: string, materialId: string): Promise<number> {
  const { data } = await supabase.from("receta_material").select("producto_id").eq("material_id", materialId);
  const productos = [...new Set((data ?? []).map((r) => r.producto_id))];
  let cambiados = 0;
  for (const productoId of productos) {
    const receta = await recetaDe(supabase, productoId);
    if (!receta) continue;
    const compra = costoDeReceta(receta.lineas, receta.rinde);
    const { error } = await supabase.from("costo_producto").delete().eq("producto_id", productoId).eq("tipo", "compra");
    if (error) continue;
    if (compra > 0) {
      const { error: errorNuevo } = await supabase
        .from("costo_producto")
        .insert({ producto_id: productoId, negocio_id: negocioId, tipo: "compra", monto: aDolares(compra), por_unidad: true });
      if (errorNuevo) continue;
    }
    cambiados++;
  }
  return cambiados;
}

/**
 * Cuánto queda de cada material cuyas compras se anotaron (por id): lo comprado menos lo gastado al hacer los productos con
 * receta. Solo cuentan los productos hechos desde la primera compra anotada del material: antes no se sabía qué había. Un
 * material sin compras anotadas no aparece. Si la base todavía no tiene la tabla, sale vacío.
 */
export async function existenciasDeMateriales(supabase: Cliente, negocioId: string): Promise<Map<string, number>> {
  const [compras, recetas] = await Promise.all([
    supabase.from("compra_material").select("material_id, cantidad, creado_en").eq("negocio_id", negocioId),
    supabase.from("receta_material").select("material_id, cantidad, producto(rinde, creado_en, existencia(cantidad))").eq("negocio_id", negocioId),
  ]);
  const resultado = new Map<string, number>();
  if (compras.error || !compras.data?.length) return resultado;

  const comprado = new Map<string, { total: number; desde: string }>();
  for (const c of compras.data) {
    const previo = comprado.get(c.material_id);
    comprado.set(c.material_id, { total: (previo?.total ?? 0) + Number(c.cantidad), desde: previo && previo.desde < c.creado_en ? previo.desde : c.creado_en });
  }
  const consumos = new Map<string, ConsumoDeMaterial[]>();
  for (const r of recetas.data ?? []) {
    const p = r.producto;
    const desde = comprado.get(r.material_id)?.desde;
    if (!p || !p.rinde || !desde || p.creado_en < desde) continue;
    const unidades = p.existencia.reduce((suma, e) => suma + e.cantidad, 0);
    consumos.set(r.material_id, [...(consumos.get(r.material_id) ?? []), { unidades, cantidad: Number(r.cantidad), rinde: p.rinde }]);
  }
  for (const [id, { total }] of comprado) resultado.set(id, existenciaDeMaterial(total, consumos.get(id) ?? []));
  return resultado;
}

/** Lo que valen los materiales que quedan, a su precio de hoy (0 si no se lleva su existencia). */
export async function valorDeMaterialesGuardados(supabase: Cliente, negocioId: string): Promise<Centavos> {
  const [existencias, materiales] = await Promise.all([existenciasDeMateriales(supabase, negocioId), listarMateriales(supabase, negocioId)]);
  return materiales.reduce((suma, m) => suma + valorDeMaterial(m.precio, existencias.get(m.id) ?? 0), 0);
}

export type LineaDeCompra = { nombre: string; cantidad: number };

/** Anota lo que se compró de cada material: sube su existencia. Devuelve el nombre que no existe, o false si falló. */
export async function registrarCompraDeMateriales(
  supabase: Cliente,
  negocioId: string,
  lineas: readonly LineaDeCompra[],
  monto?: Centavos,
): Promise<{ ok: true } | { ok: false; desconocido?: string }> {
  const existentes = new Map((await listarMateriales(supabase, negocioId)).map((m) => [claveDeMaterial(m.nombre), m.id]));
  const filas: { negocio_id: string; material_id: string; cantidad: number; monto?: number }[] = [];
  for (const l of lineas) {
    const id = existentes.get(claveDeMaterial(l.nombre));
    if (!id) return { ok: false, desconocido: l.nombre };
    filas.push({ negocio_id: negocioId, material_id: id, cantidad: l.cantidad });
  }
  // El dinero de la compra va en la primera línea: es lo que se pagó por todo, no por cada una
  if (filas.length && monto) filas[0].monto = aDolares(monto);
  const { error } = await supabase.from("compra_material").insert(filas);
  return error ? { ok: false } : { ok: true };
}

/** Lee las líneas de la compra que manda el formulario (un JSON): material y cuánto compró. Vacío si algo no cuadra. */
export function leerLineasDeCompra(json: string | undefined): LineaDeCompra[] {
  try {
    const crudo: unknown = JSON.parse(json || "[]");
    if (!Array.isArray(crudo) || crudo.length > 30) return [];
    const lineas: LineaDeCompra[] = [];
    for (const l of crudo as Record<string, unknown>[]) {
      const nombre = typeof l?.nombre === "string" ? l.nombre.trim() : "";
      const cantidad = typeof l?.cantidad === "string" ? leerCantidad(l.cantidad) : null;
      if (!nombre && cantidad === null) continue;
      if (!nombre || nombre.length > 80 || cantidad === null) return [];
      lineas.push({ nombre, cantidad });
    }
    return lineas;
  } catch {
    return [];
  }
}
