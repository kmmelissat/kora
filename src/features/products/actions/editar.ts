"use server";

import { resolverCategorias } from "@/features/categories/repositorio";
import { revalidatePath } from "next/cache";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { redirect } from "next/navigation";
import { leerInfoExtra, tieneInfoExtra } from "../infoExtra";
import { leerFichaVenta, tieneFichaVenta } from "../fichaVenta";
import { guardarFichaVenta, productoConCodigo } from "../repositorioFichaVenta";
import { leerFichaTienda, tieneFichaTienda } from "../fichaTienda";
import { guardarFichaTienda, obtenerFichaTienda } from "../repositorioFichaTienda";
import { fotosValidas, leerCostos, leerNombreYPrecio, valoresDe } from "../leerFormulario";
import {
  actualizarFichaDelGrupo,
  actualizarProducto,
  ajustarExistencia,
  guardarFotos,
  guardarInfoExtra,
  guardarVariante,
  listarGrupo,
  obtenerProducto,
  reemplazarCostos,
} from "../repositorio";
import { leerReceta } from "../receta";
import { guardarReceta } from "../repositorioMateriales";
import type { EstadoNuevo } from "./nuevo";
import { nombreConVariante } from "@/domain";
import { borrarSiNadieLasUsa } from "@/lib/fotosSueltas";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { MAX_ETIQUETA_VARIANTE } from "../limites";

const t = textos.productos.form;
const te = textos.productos.editar;

/** Guarda todo lo del formulario de producto: ficha, fotos, cantidad y costos. Es el mismo formulario que para crear. */
export async function editarProducto(
  codigo: number,
  _anterior: EstadoNuevo,
  formData: FormData,
): Promise<EstadoNuevo> {
  const valores = valoresDe(formData);
  const texto = (k: string) => (valores[k] ?? "").trim();
  const { nombre, precio, errores: erroresBasicos } = leerNombreYPrecio(valores);
  const errores: NonNullable<EstadoNuevo["errores"]> = { ...erroresBasicos };
  // En un producto con variantes el nombre es el base y cada variante tiene su etiqueta.
  const etiqueta = texto("variante");
  if ("variante" in valores && !etiqueta) errores.variante = t.errorVariantes.etiqueta;
  else if ("variante" in valores && etiqueta.length > MAX_ETIQUETA_VARIANTE) errores.variante = t.errorVariantes.larga(etiqueta, MAX_ETIQUETA_VARIANTE);

  // Si el precio nuevo ya no es menor que el de antes, deja de ser una oferta: el tachado se quita solo, sin error
  const { info } = leerInfoExtra(valores, precio);

  const cantidad = Number(texto("cantidad") || "NaN");
  if (!Number.isInteger(cantidad) || cantidad < 0) errores.cantidad = te.errorCantidad;

  const { costos, errores: erroresCostos } = leerCostos(valores);
  Object.assign(errores, erroresCostos);
  if (Object.keys(errores).length) return { errores, valores };

  // La autorización real la hace RLS (solo gestiona quien es dueña o administradora).
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { errores: { general: te.errorPermiso }, valores };
  const producto = await obtenerProducto(supabase, negocio.id, codigo, false);
  if (!producto) return { errores: { general: te.errorGeneral }, valores };

  // El código propio y el de barras son de un producto suelto; con variantes solo vale el IVA, que es de todas
  const venta = leerFichaVenta(producto.grupo ? { ...valores, sku: "", codigo_barras: "" } : valores);
  if (!producto.grupo && venta.codigoBarras) {
    const usa = await productoConCodigo(supabase, negocio.id, venta.codigoBarras, producto.id);
    if (usa) return { errores: { codigo_barras: textos.productos.form.barras.repetido(usa) }, valores };
  }

  // No se puede dejar menos unidades que las que ya están prometidas o vendidas.
  const comprometidas = producto.apartadas + producto.vendidas;
  if (cantidad < comprometidas) return { errores: { cantidad: te.errorCantidadMinima(comprometidas) }, valores };

  const [categoriaId] = await resolverCategorias(supabase, negocio.id, [texto("categoria")]);
  const ficha = {
    descripcion: texto("descripcion") || null,
    categoria_id: categoriaId,
    marca: texto("marca") || null,
    condicion: texto("condicion") === "usado" ? ("usado" as const) : ("nuevo" as const),
  };
  const fotos = fotosValidas(valores.fotos, negocio.id);
  const general = { errores: { general: te.errorGeneral }, valores };

  if (producto.grupo && producto.variante) {
    const miembros = await listarGrupo(supabase, negocio.id, producto.grupo, false);
    // Dos variantes no pueden llamarse igual.
    if (miembros.some((m) => m.id !== producto.id && m.variante?.toLowerCase() === etiqueta.toLowerCase())) {
      return { errores: { variante: t.errorVariantes.repetida }, valores };
    }
    // El nombre base y la ficha son de todas; el precio, el stock, el costo y las fotos son solo de esta variante.
    const todas = miembros.map((m) => (m.id === producto.id ? { ...m, variante: etiqueta } : m));
    const okFicha = await actualizarFichaDelGrupo(supabase, todas, nombre, ficha, nombreConVariante);
    const okFotos = await guardarFotos(supabase, producto.id, fotos);
    const okPrecio = await actualizarProducto(supabase, producto.id, { nombre: nombreConVariante(nombre, etiqueta), precio: precio!, ...ficha });
    const okVariante = await guardarVariante(supabase, producto.id, {
      grupo: producto.grupo,
      variante: etiqueta,
      nombre: nombreConVariante(nombre, etiqueta),
    });
    if (!okFicha || !okFotos || !okPrecio || !okVariante) return general;
  } else {
    const ok = await actualizarProducto(supabase, producto.id, { nombre, precio: precio!, ...ficha });
    if (!ok || !(await guardarFotos(supabase, producto.id, fotos))) return general;
  }

  if (cantidad !== producto.cantidad && (await ajustarExistencia(supabase, producto.id, cantidad)) !== "ok") return general;
  if (!(await reemplazarCostos(supabase, negocio.id, producto.id, costos))) return general;
  // La receta de una tanda solo la lleva un producto suelto; sin ella (o si se cambió la forma de contar) se quita.
  // Falla sin avisar: el costo ya quedó guardado y no depende de esto.
  if (!producto.grupo) await guardarReceta(supabase, negocio.id, producto.id, leerReceta(valores.receta));

  // Detalles, estado y precio de antes: los dos primeros son de todas las variantes; el precio, de esta.
  // Sin ficha_producto.sql esto falla: solo se avisa si la persona de verdad llenó algo.
  const todas = producto.grupo ? (await listarGrupo(supabase, negocio.id, producto.grupo, false)).map((m) => m.id) : [producto.id];
  const okInfo = await guardarInfoExtra(supabase, { todas, esta: producto.id }, info);
  if (!okInfo && tieneInfoExtra(info)) return general;
  // Siempre se guarda (así se puede apagar el IVA o borrar un código); si falla, solo se avisa cuando la persona llenó algo
  const okVenta = await guardarFichaVenta(supabase, { todas, esta: producto.grupo ? null : producto.id }, venta);
  if (!okVenta && tieneFichaVenta(venta)) return general;
  // Mostrar u ocultar vale para todas las variantes; el texto de Google, para esta página
  const tienda = leerFichaTienda(valores);
  const { activa } = await obtenerFichaTienda(supabase, producto.id);
  if (!(await guardarFichaTienda(supabase, { todas, seo: [producto.id] }, tienda, activa)) && tieneFichaTienda(tienda)) return general;

  // Las fotos que se quitaron ya no se usan (las variantes del mismo producto pueden compartirlas: eso lo comprueba el helper)
  await borrarSiNadieLasUsa(supabase, producto.fotos.filter((f) => !fotos.includes(f)));

  await rastrearAccion("producto_editado");
  revalidatePath("/", "layout");
  redirect(`/productos/${codigo}?guardado=${encodeURIComponent(nombre)}`);
}
