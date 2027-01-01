"use server";

import { listarCategorias, resolverCategorias } from "@/features/categories/repositorio";
import { CAMPO_PAGO_COMPRA } from "@/features/gestion/campos";
import { anotarCompra, plataDeCompra } from "@/features/gestion/compra";
import type { Route } from "next";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { proveedorIA } from "@/features/ai/index";
import { leerInfoExtra } from "../infoExtra";
import { fotosValidas, leerCostos, leerNombreYPrecio, valoresDe } from "../leerFormulario";
import { crearProducto } from "../repositorio";
import { leerFichaVenta } from "../fichaVenta";
import { guardarCodigosDeVariante, guardarFichaVentaAlCrear, productoConCodigo } from "../repositorioFichaVenta";
import { opcionesCiertas } from "../opcionesDeFoto";
import { MAX_SEO_DESCRIPCION, conMayuscula, leerFichaTienda, recortarEnPalabra, tieneFichaTienda, tituloDeGoogle } from "../fichaTienda";
import { guardarFichaTienda } from "../repositorioFichaTienda";
import { leerReceta, recetaDeOpcion } from "../receta";
import { guardarReceta } from "../repositorioMateriales";
import { leerFilas, validarFilas, type ErrorGrupo } from "../edicionGrupo";
import { nombresDeOpciones } from "../variantes";
import { fotosDeVariante, fotosSueltas } from "../fotosVariantes";
import { nombreConVariante } from "@/domain";
import { esRutaFoto, urlFoto } from "@/lib/fotos";
import { contextoDeLaTienda } from "@/features/store-settings/repositorio";
import { negocioActual } from "@/lib/negocio";
import { rastrearServidor } from "@/lib/analiticaServidor";
import { conBusqueda, ruta } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { MAX_ETIQUETA_VARIANTE } from "../limites";

const t = textos.productos.form;

export type EstadoNuevo = {
  errores?: Partial<Record<"nombre" | "precio" | "cantidad" | "variantes" | "variante" | "categoria" | "precio_anterior" | "compra" | "envio" | "importacion" | "mano_obra" | "otro" | "codigo_barras" | "general", string>>;
  valores?: Record<string, string>;
};

function textoErrorFilas(e: ErrorGrupo): string {
  if (e.tipo === "precio") return textos.productos.editar.grupo.errorPrecio;
  if (e.tipo === "cantidad" || e.tipo === "comprometidas") return t.errorVariantes.cantidad;
  if (e.tipo === "larga") return t.errorVariantes.larga(e.etiqueta, MAX_ETIQUETA_VARIANTE);
  if (e.tipo === "barrasRepetidas") return t.errorVariantes.barrasRepetidas(e.etiqueta);
  return t.errorVariantes[e.tipo];
}

/** Adónde ir al guardar: la ficha, o el formulario limpio si pidió "guardar y agregar otro". Lleva el nombre para el aviso. */
function destino(valores: Record<string, string>, codigo: number, nombre: string): Route {
  const creado = new URLSearchParams({ creado: nombre });
  return conBusqueda(valores.otro === "1" ? "/productos/nuevo" : ruta(`/productos/${codigo}`), creado);
}

export async function nuevoProducto(
  _anterior: EstadoNuevo,
  formData: FormData,
): Promise<EstadoNuevo> {
  const valores = valoresDe(formData);
  // La base también lo rechaza, pero aquí se avisa bien (con variantes saldría "se crearon 0 de N").
  const { supabase, negocio } = await negocioActual();
  if (!negocio.puedeGestionar) return { errores: { general: t.errorPermiso }, valores };

  // Simple o con variantes, como la pestaña del formulario. Con variantes el precio y la cantidad son de cada fila.
  const conVariantes = valores.tipo === "variantes";
  const { nombre, precio, errores: erroresBasicos } = leerNombreYPrecio(valores);
  const errores: NonNullable<EstadoNuevo["errores"]> = { ...erroresBasicos };
  if (conVariantes) delete errores.precio;

  const validadas = conVariantes ? validarFilas(leerFilas(valores.variantesFilas), new Map()) : null;
  if (validadas && !validadas.ok) errores.variantes = textoErrorFilas(validadas.error);
  else if (validadas?.ok && validadas.filas.length < 2) errores.variantes = t.errorVariantes.pocas;

  // El precio de antes es de un producto simple; con variantes no se pide
  const { info, errorPrecioAnterior } = leerInfoExtra(conVariantes ? { ...valores, precio_anterior: "" } : valores, precio);
  if (errorPrecioAnterior) errores.precio_anterior = t.precioAntes.error;

  const cantidad = Number((valores.cantidad ?? "1").trim() || "1");
  if (!conVariantes && (!Number.isInteger(cantidad) || cantidad < 1)) errores.cantidad = t.errorCantidad;

  // Con variantes, el costo de compra va en cada fila; envío, importación y otros son de todas
  const { costos, errores: erroresCostos } = leerCostos(conVariantes ? { ...valores, compra: "" } : valores);
  Object.assign(errores, erroresCostos);

  // El código propio y el de barras son de un producto suelto; con variantes solo vale el IVA, que es de todas
  const ficha = leerFichaVenta(conVariantes ? { ...valores, sku: "", codigo_barras: "" } : valores);
  if (ficha.codigoBarras) {
    const usa = await productoConCodigo(supabase, negocio.id, ficha.codigoBarras);
    if (usa) errores.codigo_barras = t.barras.repetido(usa);
  }

  // Cada variante puede traer su código de barras: ninguno debe estar ya en uso en el negocio
  if (validadas?.ok) {
    for (const f of validadas.filas) {
      if (!f.barras) continue;
      const usa = await productoConCodigo(supabase, negocio.id, f.barras);
      if (usa) {
        errores.variantes = t.barras.repetido(usa);
        break;
      }
    }
  }

  if (Object.keys(errores).length) return { errores, valores };

  const tienda = leerFichaTienda(valores);
  const fotos = fotosValidas(valores.fotos, negocio.id);
  // La categoría se escribe o se elige por su nombre: si no existe en el negocio, se crea
  const [categoriaId] = await resolverCategorias(supabase, negocio.id, [valores.categoria]);
  const comun = {
    nombre,
    precio: precio ?? 0,
    cantidad,
    descripcion: valores.descripcion?.trim() || undefined,
    categoriaId,
    marca: valores.marca?.trim() || undefined,
    condicion: valores.condicion === "usado" ? ("usado" as const) : ("nuevo" as const),
    fotos,
    costos,
    info,
  };

  if (validadas?.ok) {
    // Cada variante es un producto hermano con su código, precio, stock, costo de compra y fotos (si no tiene, las del producto)
    const grupo = crypto.randomUUID();
    const opcionesVariante = nombresDeOpciones(valores.opcionesNombres);
    const creados: number[] = [];
    let pagado = 0;
    // Si lo prepara, cada opción guarda su receta: la base más lo que lleva de más (así Mis materiales recalcula su costo)
    const recetaBase = leerReceta(valores.receta);
    // Las fotos de arriba que ninguna variante eligió se guardan en todas, para no perderlas
    const sueltas = fotosSueltas(fotos, validadas.filas.map((f) => fotosValidas(JSON.stringify(f.fotos), negocio.id)));
    // Una por una, para que los códigos queden en el orden de la tabla
    for (const f of validadas.filas) {
      const r = await crearProducto(supabase, negocio.id, {
        ...comun,
        nombre: nombreConVariante(nombre, f.etiqueta),
        precio: f.precio,
        cantidad: f.cantidad,
        // Las que eligió la variante, en su orden (la primera es la que se ve); sin elegir, las generales
        fotos: fotosDeVariante(fotos, fotosValidas(JSON.stringify(f.fotos), negocio.id), sueltas),
        costos: [...(f.compra === null ? [] : [{ tipo: "compra" as const, monto: f.compra }]), ...costos],
        grupo,
        variante: f.etiqueta,
        opcionesVariante,
      });
      if ("error" in r) break;
      creados.push(r.codigo);
      await guardarFichaVentaAlCrear(supabase, r.id, ficha);
      await guardarCodigosDeVariante(supabase, r.id, { sku: f.sku, barras: f.barras }, true);
      await guardarFichaTienda(supabase, { todas: [r.id], seo: [r.id] }, tienda, false);
      const recetaOpcion = recetaBase ? recetaDeOpcion(recetaBase, valores.recetasExtras, f.etiqueta) : null;
      if (recetaOpcion) await guardarReceta(supabase, negocio.id, r.id, recetaOpcion);
      pagado += plataDeCompra([...(f.compra === null ? [] : [{ tipo: "compra", monto: f.compra }]), ...costos], f.cantidad);
    }
    await anotarCompra(supabase, negocio.id, valores[CAMPO_PAGO_COMPRA], pagado, nombre);
    revalidatePath("/", "layout");
    if (creados.length === validadas.filas.length) {
      await rastrearServidor("producto_creado", negocio.usuarioId, { variantes: creados.length });
      redirect(destino(valores, creados[0], nombre));
    }
    return { errores: { general: t.errorVariantesParcial(creados.length, validadas.filas.length) }, valores };
  }

  const resultado = await crearProducto(supabase, negocio.id, comun);

  if ("error" in resultado) {
    const general = resultado.error === "sin_permiso" ? t.errorPermiso : t.errorGeneral;
    return { errores: { general }, valores };
  }
  // Si lo hace por tanda, se guarda su receta: así Mis materiales puede actualizar el costo cuando cambie un precio.
  // Falla sin avisar: el costo del producto ya quedó guardado y no depende de esto.
  const receta = leerReceta(valores.receta);
  if (receta) await guardarReceta(supabase, negocio.id, resultado.id, receta);
  // El producto ya quedó creado: si el código o el IVA no se pudieron guardar (falta el SQL), se avisa en vez de callar
  if (!(await guardarFichaVentaAlCrear(supabase, resultado.id, ficha))) {
    revalidatePath("/", "layout");
    return { errores: { general: t.errorFichaVenta(nombre) }, valores };
  }
  // Mostrar u ocultar y el texto de Google: solo se intenta si la persona cambió algo (así crear no depende del SQL)
  if (!(await guardarFichaTienda(supabase, { todas: [resultado.id], seo: [resultado.id] }, tienda, false)) && tieneFichaTienda(tienda)) {
    revalidatePath("/", "layout");
    return { errores: { general: t.errorFichaTienda(nombre) }, valores };
  }
  await anotarCompra(supabase, negocio.id, valores[CAMPO_PAGO_COMPRA], plataDeCompra(costos, cantidad), nombre);
  revalidatePath("/", "layout");
  await rastrearServidor("producto_creado", negocio.usuarioId, { variantes: 1 });
  redirect(destino(valores, resultado.codigo, nombre));
}

export type FichaSugerida = {
  nombre: string;
  descripcion: string;
  categoria: string | null;
  marca: string | null;
  /** Versiones que Kora ve en la foto, por ejemplo los colores de una misma funda */
  opciones: { nombre: string; valores: string[]; /** Lo supuso Kori (por ejemplo el modelo del celular): se avisa para revisarlo */ sugerida: boolean }[];
  /** Nuevo o usado, si se nota; null si no se sabe */
  condicion: "nuevo" | "usado" | null;
  /** Datos concretos que se ven o se leen (material, compatibilidad…) */
  detalles: { nombre: string; valor: string }[];
  /** Cómo aparecería en Google; null si Kori no propuso nada */
  seoTitulo: string | null;
  seoDescripcion: string | null;
  /** Solo si es usado: lo que se ve de su estado */
  estadoDetalle: string | null;
};

/**
 * Kori mira las fotos de un producto con versiones y dice cuál muestra cada una (qué color, qué sabor).
 * Solo propone: la persona puede cambiarlo, y lo que no se ve claro queda sin asignar.
 */
export async function asignarFotosAVersiones(
  rutas: string[],
  versiones: string[],
): Promise<{ asignaciones: { ruta: string; valor: string | null }[] } | { error: "sin_ia" | "no_se_pudo" }> {
  const { negocio } = await negocioActual();
  const lista = [...new Set(versiones.map((v) => v.trim()).filter(Boolean))].slice(0, 12);
  const fotos = rutas.slice(0, 8);
  // Solo fotos del propio negocio: las URLs se arman aquí
  if (!negocio.puedeGestionar || fotos.length < 2 || lista.length < 2 || !fotos.every((r) => esRutaFoto(r, negocio.id))) return { error: "no_se_pudo" };
  const ia = proveedorIA();
  if (!ia) return { error: "sin_ia" };
  try {
    const r = await ia.asignarFotosAVersiones(fotos.map(urlFoto), lista);
    // Solo vale una versión de la lista, tal cual; cualquier otra cosa queda sin asignar
    const canonicas = new Map(lista.map((v) => [v.toLowerCase(), v]));
    return {
      asignaciones: fotos.map((ruta, i) => {
        const dicha = r.fotos.find((f) => f.foto === i + 1)?.version?.trim().toLowerCase();
        return { ruta, valor: (dicha && canonicas.get(dicha)) || null };
      }),
    };
  } catch {
    return { error: "no_se_pudo" };
  }
}

/** "Completar con la foto": la IA lee la foto y propone nombre, descripción y categoría. Todo editable. */
export async function sugerirFicha(
  ruta: string,
): Promise<{ ficha: FichaSugerida } | { error: "sin_ia" | "no_se_pudo" }> {
  const { supabase, negocio } = await negocioActual();
  // Solo quien puede crear productos, y solo con una foto de su propio negocio: la URL se arma aquí.
  if (!negocio.puedeGestionar || !esRutaFoto(ruta, negocio.id)) return { error: "no_se_pudo" };

  const ia = proveedorIA();
  if (!ia) return { error: "sin_ia" };
  try {
    // Lo que la tienda cuenta de sí misma, más las categorías que ya armó: así Kori propone una de ellas en vez de inventar otra
    const propias = (await listarCategorias(supabase, negocio.id).catch(() => [])).map((c) => c.nombre);
    const contexto = [(await contextoDeLaTienda(supabase, negocio.id).catch(() => "")).trim(), propias.length ? `Categorías de esta tienda: ${propias.join(" | ")}` : ""]
      .filter(Boolean)
      .join("\n");
    const f = await ia.entenderFoto(urlFoto(ruta), "", contexto);
    // La talla o el tono que se ve va a los detalles, si no está ya ahí
    const detalles = f.detalles
      .map((d) => ({ nombre: d.nombre.trim().slice(0, 40), valor: d.valor.trim().slice(0, 80) }))
      .filter((d) => d.nombre && d.valor);
    if (f.detalle && !detalles.some((d) => d.valor.toLowerCase() === f.detalle!.toLowerCase())) detalles.push({ nombre: t.kori.tallaTono, valor: f.detalle });
    return {
      ficha: {
        nombre: f.nombre,
        descripcion: f.descripcion,
        categoria: f.categoria,
        marca: f.marca,
        opciones: opcionesCiertas(f.opciones, contexto),
        condicion: f.condicion,
        detalles: detalles.slice(0, 6),
        seoTitulo: tituloDeGoogle(f.seoTitulo, negocio.nombre),
        seoDescripcion: f.seoDescripcion?.trim() ? conMayuscula(recortarEnPalabra(f.seoDescripcion, MAX_SEO_DESCRIPCION)) : null,
        estadoDetalle: f.condicion === "usado" && f.estadoDetalle?.trim() ? f.estadoDetalle.trim().slice(0, 200) : null,
      },
    };
  } catch {
    return { error: "no_se_pudo" };
  }
}
