"use server";

import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { redirect } from "next/navigation";
import { leerDolares, repartirCostosDeLote, type DesgloseCosto, type MontosPorRubro } from "@/domain/index";
import { CAMPO_PAGO_COMPRA } from "@/features/gestion/campos";
import { anotarCompra } from "@/features/gestion/compra";
import { MAXIMO_LOTE } from "../limites";
import { categoriaNoExiste } from "../leerFormulario";
import { crearProducto } from "../repositorio";
import { guardarFichaTienda } from "../repositorioFichaTienda";
import { FICHA_TIENDA_INICIAL } from "../fichaTienda";
import { esRutaFoto } from "@/lib/fotos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

const t = textos.productos.lote;

export type EstadoLote = { error?: string };

function lista(json: FormDataEntryValue | null): unknown[] {
  try {
    const v: unknown = JSON.parse(String(json ?? "[]"));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

/** Una foto = un producto, con las unidades que traiga. Lo que costó la compra (productos, envío, importación y otros) se reparte entre todas las piezas. */
export async function crearLote(_anterior: EstadoLote, formData: FormData): Promise<EstadoLote> {
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { error: t.errorPermiso };

  const fotos = lista(formData.get("fotos"));
  const nombres = lista(formData.get("nombres"));
  if (!fotos.length || fotos.length > MAXIMO_LOTE) return { error: t.errorFotos(MAXIMO_LOTE) };
  if (nombres.length !== fotos.length) return { error: t.errorGeneral };

  const rutas = fotos.filter((r): r is string => esRutaFoto(r, negocio.id));
  if (rutas.length !== fotos.length) return { error: t.errorGeneral };

  const limpios = nombres.map((n) => (typeof n === "string" ? n.trim() : ""));
  if (limpios.some((n) => !n || n.length > 120)) return { error: t.errorNombres };

  // Cada pieza puede traer su propio precio; la que lo deja vacío usa el de todas.
  const textoPrecio = String(formData.get("precio") ?? "").trim();
  const precioComun = textoPrecio ? leerDolares(textoPrecio) : null;
  if (textoPrecio && precioComun === null) return { error: textos.productos.form.errorPrecio };
  const propios = lista(formData.get("precios"));
  if (propios.length !== fotos.length) return { error: t.errorGeneral };
  const precios: number[] = [];
  for (const p of propios) {
    const texto = typeof p === "string" ? p.trim() : "";
    const monto = texto ? leerDolares(texto) : precioComun;
    if (texto && monto === null) return { error: t.errorPreciosPieza };
    if (monto === null) return { error: t.errorSinPrecio };
    precios.push(monto);
  }

  // Cuántas unidades trae cada pieza (una foto puede ser un producto con varias unidades)
  const traidas = lista(formData.get("cantidades"));
  if (traidas.length !== fotos.length) return { error: t.errorGeneral };
  const cantidades = traidas.map((c) => Number(typeof c === "string" ? c.trim() || "1" : c));
  if (cantidades.some((c) => !Number.isInteger(c) || c < 1 || c > 9999)) return { error: t.errorCantidades };

  // Lo que costó la compra: productos, envío, importación y otros, que se reparten entre las piezas
  const montos: MontosPorRubro = {};
  for (const [campo, tipo] of [["costo_compra", "compra"], ["costo_envio", "envio"], ["costo_importacion", "importacion"], ["costo_otro", "otro"]] as const) {
    const texto = String(formData.get(campo) ?? "").trim();
    if (!texto) continue;
    const monto = leerDolares(texto);
    if (monto === null) return { error: textos.productos.form.errorCosto };
    montos[tipo] = monto;
  }
  // «Cada uno costó distinto»: lo que costó cada unidad de cada pieza; el envío y lo demás se siguen repartiendo
  const costosDeCada: (number | null)[] = [];
  if (formData.get("modo_costo") === "cada") {
    const costosPieza = lista(formData.get("costos"));
    if (costosPieza.length !== fotos.length) return { error: t.errorGeneral };
    for (const c of costosPieza) {
      const texto = typeof c === "string" ? c.trim() : "";
      const monto = texto ? leerDolares(texto) : null;
      if (texto && monto === null) return { error: textos.productos.form.errorCosto };
      costosDeCada.push(monto);
    }
  }
  const { porUnidad, compartido } = repartirCostosDeLote({
    montos,
    segun: formData.get("reparto") === "valor" ? "valor" : "unidades",
    piezas: rutas.map((_, i) => ({ cantidad: cantidades[i], precio: precios[i] })),
    propios: costosDeCada,
  });

  // La categoría de cada pieza; la que no tiene usa la de todas
  const propias = lista(formData.get("categorias"));
  if (propias.length !== fotos.length) return { error: t.errorGeneral };
  const categoriaComun = String(formData.get("categoria") ?? "").trim();
  const categorias = propias.map((c) => (typeof c === "string" && c.trim() ? c.trim() : categoriaComun) || undefined);
  if (categorias.some((c) => categoriaNoExiste(c ?? ""))) return { error: textos.productos.form.categorias.errorNoExiste };
  const condicion = formData.get("condicion") === "usado" ? "usado" : "nuevo";

  // Cada pieza es independiente: si una falla, las otras se crean igual y se avisa cuántas.
  const resultados = await Promise.allSettled(
    rutas.map((ruta, i) =>
      crearProducto(supabase, negocio.id, {
        nombre: limpios[i],
        precio: precios[i],
        cantidad: cantidades[i],
        categoria: categorias[i],
        condicion,
        fotos: [ruta],
        costos: (Object.entries(porUnidad[i]) as [keyof DesgloseCosto, number][]).flatMap(([tipo, monto]) => (monto > 0 ? [{ tipo, monto }] : [])),
      }),
    ),
  );
  const nuevos = resultados.flatMap((r) => (r.status === "fulfilled" && !("error" in r.value) ? [r.value.id] : []));
  const creados = nuevos.length;

  // «Mostrar en mi tienda» apagado: los productos se crean ocultos. Si no se puede, se avisa pero no se pierde nada.
  let avisoTienda = false;
  if (formData.get("visible_en_tienda") === "0" && nuevos.length) {
    avisoTienda = !(await guardarFichaTienda(supabase, { todas: nuevos, seo: [] }, { ...FICHA_TIENDA_INICIAL, visible: false }, true));
  }

  // Lo que costaron las piezas que sí se crearon: una sola salida de dinero para toda la compra
  const pagado = resultados.reduce((s, r, i) => s + (r.status === "fulfilled" && !("error" in r.value) ? compartido[i] : 0), 0);
  await anotarCompra(supabase, negocio.id, String(formData.get(CAMPO_PAGO_COMPRA) ?? ""), pagado, t.titulo.toLowerCase());

  await rastrearAccion("lote_creado", { productos: creados });
  revalidatePath("/", "layout");
  if (creados === rutas.length && !avisoTienda) redirect(`/productos?lote=${creados}`);
  if (creados === rutas.length) return { error: t.errorTienda };
  return { error: t.errorParcial(creados, rutas.length) };
}
