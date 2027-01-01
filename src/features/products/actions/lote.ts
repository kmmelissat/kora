"use server";

import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { redirect } from "next/navigation";
import { leerDolares, repartirCostosDeLote, type DesgloseCosto, type MontosPorRubro } from "@/domain/index";
import { CAMPO_PAGO_COMPRA } from "@/features/gestion/campos";
import { anotarCompra } from "@/features/gestion/compra";
import { MAXIMO_LOTE } from "../limites";
import { nombreConVariante } from "@/domain";
import { resolverCategorias } from "@/features/categories/repositorio";
import { MAX_SKU } from "../fichaVenta";
import { validarFilas } from "../edicionGrupo";
import { crearProducto } from "../repositorio";
import { guardarCodigosDeVariante } from "../repositorioFichaVenta";
import { etiquetaLarga, leerVariantesDeLote, type VariantesDeLote } from "../variantesDeLote";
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

/** Una unidad que se crea: un producto simple (una por foto) o una variante de la foto (una por fila de su tabla) */
type Item = {
  foto: number;
  /** La etiqueta de la variante («iPhone 13 · Rosa»); ausente si es un producto simple */
  etiqueta?: string;
  precio: number;
  cantidad: number;
  /** Lo que costó cada unidad cuando cada uno costó distinto */
  propio: number | null;
  sku: string;
};

/**
 * Una foto = un producto, o un grupo de variantes si Kori vio varias versiones en ella. Lo que costó la compra (productos,
 * envío, importación y otros) se reparte entre todas las unidades.
 */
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

  // El precio de todos y las unidades de todos: lo usa cada producto (o variante) que no puso lo suyo
  const textoPrecio = String(formData.get("precio") ?? "").trim();
  const precioComun = textoPrecio ? leerDolares(textoPrecio) : null;
  if (textoPrecio && precioComun === null) return { error: textos.productos.form.errorPrecio };
  const textoComun = String(formData.get("cantidad_comun") ?? "").trim();
  const propios = lista(formData.get("precios"));
  if (propios.length !== fotos.length) return { error: t.errorGeneral };
  const traidas = lista(formData.get("cantidades"));
  if (traidas.length !== fotos.length) return { error: t.errorGeneral };
  const conVariantes = lista(formData.get("variantes"));
  if (conVariantes.length !== fotos.length) return { error: t.errorGeneral };

  const montos: MontosPorRubro = {};
  for (const [campo, tipo] of [["costo_compra", "compra"], ["costo_envio", "envio"], ["costo_importacion", "importacion"], ["costo_otro", "otro"]] as const) {
    const texto = String(formData.get(campo) ?? "").trim();
    if (!texto) continue;
    const monto = leerDolares(texto);
    if (monto === null) return { error: textos.productos.form.errorCosto };
    montos[tipo] = monto;
  }
  // «Cada uno costó distinto»: lo que costó cada unidad; el envío y lo demás se siguen repartiendo
  const cadaUno = formData.get("modo_costo") === "cada";
  const costosPieza = lista(formData.get("costos"));
  if (cadaUno && costosPieza.length !== fotos.length) return { error: t.errorGeneral };

  // Las unidades que se van a crear, en orden: un producto simple por foto, o una variante por fila de su tabla
  const items: Item[] = [];
  const variantesDe: (VariantesDeLote | null)[] = [];
  const codigosSimples = lista(formData.get("skus"));
  for (let i = 0; i < rutas.length; i++) {
    const v = leerVariantesDeLote(conVariantes[i]);
    variantesDe.push(v);
    if (v) {
      if (etiquetaLarga(v)) return { error: t.errorVariantes(i + 1) };
      const validadas = validarFilas(
        v.filas.map((fila) => ({
          id: null,
          etiqueta: fila.etiqueta,
          precio: fila.precio || textoPrecio,
          cantidad: fila.cantidad || textoComun || "1",
          compra: cadaUno ? fila.compra : "",
          fotos: [],
          sku: fila.sku,
          barras: "",
        })),
        new Map(),
      );
      if (!validadas.ok) return { error: t.errorVariantes(i + 1) };
      for (const fila of validadas.filas) {
        items.push({ foto: i, etiqueta: fila.etiqueta, precio: fila.precio, cantidad: fila.cantidad, propio: cadaUno ? fila.compra : null, sku: fila.sku ?? "" });
      }
      continue;
    }
    // Un producto simple: su precio o el de todos, y sus unidades o las de todos
    const texto = typeof propios[i] === "string" ? (propios[i] as string).trim() : "";
    const monto = texto ? leerDolares(texto) : precioComun;
    if (texto && monto === null) return { error: t.errorPreciosPieza };
    if (monto === null) return { error: t.errorSinPrecio };
    const cantidad = Number(typeof traidas[i] === "string" ? (traidas[i] as string).trim() || textoComun || "1" : traidas[i]);
    if (!Number.isInteger(cantidad) || cantidad < 1 || cantidad > 9999) return { error: t.errorCantidades };
    let propio: number | null = null;
    if (cadaUno) {
      const c = typeof costosPieza[i] === "string" ? (costosPieza[i] as string).trim() : "";
      propio = c ? leerDolares(c) : null;
      if (c && propio === null) return { error: textos.productos.form.errorCosto };
    }
    items.push({ foto: i, precio: monto, cantidad, propio, sku: typeof codigosSimples[i] === "string" ? (codigosSimples[i] as string).trim().slice(0, MAX_SKU) : "" });
  }
  if (items.some((it) => !Number.isInteger(it.cantidad) || it.cantidad < 1 || it.cantidad > 9999)) return { error: t.errorCantidades };

  const { porUnidad, compartido } = repartirCostosDeLote({
    montos,
    segun: formData.get("reparto") === "valor" ? "valor" : "unidades",
    piezas: items.map((it) => ({ cantidad: it.cantidad, precio: it.precio })),
    propios: cadaUno ? items.map((it) => it.propio) : [],
  });

  // La categoría de cada producto; el que no tiene usa la de todos
  const categoriasPropias = lista(formData.get("categorias"));
  if (categoriasPropias.length !== fotos.length) return { error: t.errorGeneral };
  const categoriaComun = String(formData.get("categoria") ?? "").trim();
  const categorias = await resolverCategorias(
    supabase,
    negocio.id,
    categoriasPropias.map((c) => (typeof c === "string" && c.trim() ? c.trim() : categoriaComun) || undefined),
  );
  const condicion = formData.get("condicion") === "usado" ? "usado" : "nuevo";

  // Lo opcional de cada producto: descripción y marca (vacío = no lleva)
  const textosDe = (campo: string, largo: number) => {
    const valores = lista(formData.get(campo));
    return rutas.map((_, i) => (typeof valores[i] === "string" ? (valores[i] as string).trim().slice(0, largo) : ""));
  };
  const descripciones = textosDe("descripciones", 2000);
  const marcas = textosDe("marcas", 60);

  // Cada foto es independiente: si una falla, las otras se crean igual y se avisa cuántas. Las variantes de una misma foto
  // se crean una por una, para que sus códigos queden en el orden de la tabla.
  const creadosIdx = new Set<number>();
  const nuevos: string[] = [];
  let avisoCodigos = false;
  await Promise.all(
    rutas.map(async (ruta, i) => {
      const v = variantesDe[i];
      const grupo = v ? crypto.randomUUID() : undefined;
      for (const [k, it] of items.entries()) {
        if (it.foto !== i) continue;
        try {
          const r = await crearProducto(supabase, negocio.id, {
            nombre: it.etiqueta ? nombreConVariante(limpios[i], it.etiqueta) : limpios[i],
            precio: it.precio,
            cantidad: it.cantidad,
            categoriaId: categorias[i],
            descripcion: descripciones[i] || undefined,
            marca: marcas[i] || undefined,
            condicion,
            fotos: [ruta],
            costos: (Object.entries(porUnidad[k]) as [keyof DesgloseCosto, number][]).flatMap(([tipo, monto]) => (monto > 0 ? [{ tipo, monto }] : [])),
            ...(v && grupo ? { grupo, variante: it.etiqueta, opcionesVariante: v.nombres } : {}),
          });
          if ("error" in r) continue;
          creadosIdx.add(k);
          nuevos.push(r.id);
          // El código propio (si el SQL del SKU aún no está, crear no falla: solo se omite)
          if (it.sku && !(await guardarCodigosDeVariante(supabase, r.id, { sku: it.sku, barras: null }, true))) avisoCodigos = true;
        } catch {
          // Esta unidad no se creó; se cuenta abajo
        }
      }
    }),
  );
  const creados = nuevos.length;

  // «Mostrar en mi tienda» apagado: los productos se crean ocultos. Si no se puede, se avisa pero no se pierde nada.
  let avisoTienda = false;
  if (formData.get("visible_en_tienda") === "0" && nuevos.length) {
    avisoTienda = !(await guardarFichaTienda(supabase, { todas: nuevos, seo: [] }, { ...FICHA_TIENDA_INICIAL, visible: false }, true));
  }

  // Lo que costaron las unidades que sí se crearon: una sola salida de dinero para toda la compra
  const pagado = items.reduce((suma, _, k) => suma + (creadosIdx.has(k) ? compartido[k] : 0), 0);
  await anotarCompra(supabase, negocio.id, String(formData.get(CAMPO_PAGO_COMPRA) ?? ""), pagado, t.titulo.toLowerCase());

  await rastrearAccion("lote_creado", { productos: creados });
  revalidatePath("/", "layout");
  if (creados === items.length && !avisoTienda && !avisoCodigos) redirect(`/productos?lote=${creados}`);
  if (creados === items.length) return { error: avisoCodigos ? t.errorCodigos : t.errorTienda };
  return { error: t.errorParcial(creados, items.length) };
}
