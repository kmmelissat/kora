import { leerDolares, nombreConVariante, normalizarTexto, SEPARADOR_VARIANTE, type Centavos } from "@/domain";
import { MAX_ESTADO, MAX_NOMBRE_DETALLE, MAX_VALOR_DETALLE, type Detalle } from "@/features/products/infoExtra";
import { MAX_BARRAS, MAX_SKU } from "@/features/products/fichaVenta";
import { MAXIMO_VARIANTES } from "@/features/products/variantes";

export const CAMPOS = [
  "nombre",
  "precio",
  "cantidad",
  "costo",
  "descripcion",
  "condicion",
  "categoria",
  "marca",
  "variante",
  "talla",
  "color",
  "material",
  "estado",
  "precioAnterior",
  "sku",
  "codigoBarras",
] as const;
export type Campo = (typeof CAMPOS)[number];

/** Índice de la columna del archivo que corresponde a cada campo */
export type Mapeo = Partial<Record<Campo, number>>;

export const MAXIMO_FILAS = 500;
const MAX_NOMBRE = 120;
const MAX_DESCRIPCION = 2000;

const SINONIMOS: Record<Campo, string[]> = {
  nombre: ["nombre", "producto", "articulo", "item", "title", "name"],
  precio: ["precio", "precio de venta", "precio venta", "precio unitario", "pvp", "venta", "price"],
  cantidad: ["cantidad", "stock", "stock actual", "stock disponible", "existencia", "existencias", "existencia actual", "disponible", "unidades", "inventario", "qty", "quantity"],
  costo: ["costo", "costo unitario", "costo de compra", "precio de compra", "compra", "cost"],
  descripcion: ["descripcion", "desc", "description", "nota", "notas"],
  condicion: ["condicion", "condition", "nuevo o usado"],
  categoria: ["categoria", "tipo", "linea", "rubro", "category"],
  marca: ["marca", "brand"],
  variante: ["variante", "variant", "modelo", "opcion"],
  talla: ["talla", "talle", "size"],
  color: ["color", "tono", "colour"],
  material: ["material", "tela", "fabric"],
  estado: ["como esta", "estado de conservacion", "desgaste"],
  precioAnterior: ["precio anterior", "precio de antes", "precio regular", "precio original", "antes"],
  sku: ["sku", "codigo propio", "codigo", "codigo interno", "referencia", "ref"],
  codigoBarras: ["codigo de barras", "codigo barras", "barras", "ean", "upc", "gtin", "barcode"],
};

const normalizar = (s: string) => normalizarTexto(s).trim();

/** Columnas que se parecen a un campo pero no son: «Stock mínimo» no es la cantidad que hay. Solo cuentan si el encabezado no dice exactamente el campo. */
const NO_ES: Partial<Record<Campo, RegExp>> = { cantidad: /minim|maxim|alerta|vendid/ };

/** Propone a qué campo corresponde cada columna, por el nombre del encabezado. Nunca repite columna. */
export function proponerMapeo(encabezados: string[]): Mapeo {
  const normales = encabezados.map(normalizar);
  const usadas = new Set<number>();
  const mapeo: Mapeo = {};
  const libre = (h: string, i: number) => !usadas.has(i) && h !== "";
  // Primero todas las coincidencias exactas, para que "precio anterior" no se lo quede "precio".
  for (const campo of CAMPOS) {
    const indice = normales.findIndex((h, i) => libre(h, i) && SINONIMOS[campo].includes(h));
    if (indice !== -1) {
      mapeo[campo] = indice;
      usadas.add(indice);
    }
  }
  for (const campo of CAMPOS) {
    if (mapeo[campo] !== undefined) continue;
    const indice = normales.findIndex((h, i) => libre(h, i) && !NO_ES[campo]?.test(h) && SINONIMOS[campo].some((s) => h.includes(s)));
    if (indice !== -1) {
      mapeo[campo] = indice;
      usadas.add(indice);
    }
  }
  return mapeo;
}

const NUEVO = ["nuevo", "nueva", "new"];
const USADO = ["usado", "usada", "used", "segunda", "segunda mano", "paca", "2da"];

/** Vacío = nuevo. Si no se entiende, null (error). */
export function leerCondicion(texto: string): "nuevo" | "usado" | null {
  const n = normalizar(texto);
  if (!n) return "nuevo";
  if (NUEVO.includes(n)) return "nuevo";
  if (USADO.includes(n)) return "usado";
  return null;
}

export type FilaImportable = {
  nombre: string;
  precio: Centavos;
  cantidad: number;
  costo: Centavos | null;
  descripcion?: string;
  condicion: "nuevo" | "usado";
  categoria?: string;
  marca?: string;
  talla?: string;
  color?: string;
  varianteColumna?: string;
  /** Etiqueta de variante ("M · Negro"). Null si es un producto suelto. */
  etiqueta: string | null;
  grupo?: string;
  opcionesVariante?: string[];
  detalles: Detalle[];
  estadoDetalle: string | null;
  precioAnterior: Centavos | null;
  /** El código propio del negocio y el de barras del empaque; sirven para encontrar el producto si ya existe */
  sku?: string;
  codigoBarras?: string;
  /** Rutas de fotos ya subidas al bucket; se agregan en la vista previa, no vienen del archivo. */
  fotos?: string[];
};

export type ErrorFila =
  | "nombre"
  | "precio"
  | "cantidad"
  | "costo"
  | "condicion"
  | "precioAnterior"
  | "variante"
  | "variantes"
  | "faltaVariante"
  | "sku"
  | "codigoBarras"
  | "codigoRepetido";
export type ResultadoFila =
  | { ok: true; fila: FilaImportable }
  | { ok: false; errores: ErrorFila[] };

function detalle(nombre: string, valor: string): Detalle | null {
  const v = valor.trim().slice(0, MAX_VALOR_DETALLE);
  return v ? { nombre: nombre.slice(0, MAX_NOMBRE_DETALLE), valor: v } : null;
}

/** Valida una fila del archivo según el mapeo. Cantidad vacía = 1; costo vacío = sin costo; condición vacía = nuevo. */
export function validarFila(celdas: string[], mapeo: Mapeo): ResultadoFila {
  const leer = (campo: Campo) => (mapeo[campo] === undefined ? "" : (celdas[mapeo[campo]!] ?? "").trim());
  const errores: ErrorFila[] = [];

  const nombre = leer("nombre").slice(0, MAX_NOMBRE);
  if (!nombre) errores.push("nombre");

  const precio = leerDolares(leer("precio"));
  if (precio === null) errores.push("precio");

  const textoCantidad = leer("cantidad");
  const cantidad = textoCantidad === "" ? 1 : Number(textoCantidad);
  if (!Number.isInteger(cantidad) || cantidad < 1) errores.push("cantidad");

  const textoCosto = leer("costo");
  const costo = textoCosto === "" ? null : leerDolares(textoCosto);
  if (textoCosto !== "" && costo === null) errores.push("costo");

  const condicion = mapeo.condicion === undefined ? "nuevo" : leerCondicion(leer("condicion"));
  if (condicion === null) errores.push("condicion");

  const textoAnterior = leer("precioAnterior");
  const precioAnterior = textoAnterior === "" ? null : leerDolares(textoAnterior);
  if (textoAnterior !== "" && (precioAnterior === null || (precio !== null && precioAnterior <= precio))) {
    errores.push("precioAnterior");
  }

  // Los códigos se limpian de espacios; si pasan del largo, no se recortan (un código cortado ya no es el mismo)
  const sku = leer("sku");
  if (sku.length > MAX_SKU) errores.push("sku");
  const codigoBarras = leer("codigoBarras").replace(/\s+/g, "");
  if (codigoBarras.length > MAX_BARRAS) errores.push("codigoBarras");

  if (errores.length) return { ok: false, errores };

  const usado = condicion === "usado";
  const talla = leer("talla") || undefined;
  const color = leer("color") || undefined;
  const varianteColumna = leer("variante") || undefined;
  const detalles = [
    detalle("Talla", talla ?? ""),
    detalle("Color", color ?? ""),
    detalle("Material", leer("material")),
  ].filter((d): d is Detalle => d !== null);

  return {
    ok: true,
    fila: {
      nombre,
      precio: precio!,
      cantidad,
      costo,
      descripcion: leer("descripcion").slice(0, MAX_DESCRIPCION) || undefined,
      condicion: condicion!,
      categoria: leer("categoria") || undefined,
      marca: leer("marca") || undefined,
      talla,
      color,
      varianteColumna,
      etiqueta: null,
      detalles,
      estadoDetalle: usado ? leer("estado").slice(0, MAX_ESTADO) || null : null,
      precioAnterior,
      sku: sku || undefined,
      codigoBarras: codigoBarras || undefined,
    },
  };
}

const MAX_ETIQUETA = 40;

export function etiquetaDe(fila: FilaImportable): string | null {
  if (fila.varianteColumna) return fila.varianteColumna.slice(0, MAX_ETIQUETA);
  const partes = [fila.talla, fila.color].filter((p): p is string => !!p);
  if (!partes.length) return null;
  return partes.join(SEPARADOR_VARIANTE).slice(0, MAX_ETIQUETA);
}

/**
 * Las filas del final que no son productos: una nota, un total, «Todos los datos son de ejemplo». Tienen una sola
 * celda con texto, así que nunca podrían traer nombre y precio a la vez. Solo se quitan las del final para que el número
 * de cada fila siga siendo el de la hoja.
 */
export function quitarNotasFinales(filas: string[][], columnas: number): { filas: string[][]; notas: string[] } {
  // En una lista de una o dos columnas, una fila con una sola celda sí puede ser un producto
  if (columnas < 3) return { filas, notas: [] };
  const llenas = (f: string[]) => f.filter((c) => c.trim()).length;
  let fin = filas.length;
  const notas: string[] = [];
  while (fin > 1 && llenas(filas[fin - 1]) <= 1) {
    const texto = filas[fin - 1].find((c) => c.trim())?.trim();
    if (texto) notas.unshift(texto);
    fin--;
  }
  return { filas: filas.slice(0, fin), notas };
}

/**
 * Varias filas con el mismo nombre y talla/color/variante se vuelven un producto con variantes.
 * Una sola fila, aunque tenga talla, sigue siendo un producto suelto (la talla queda en la ficha).
 */
export function resolverVariantes(validadas: ResultadoFila[]): ResultadoFila[] {
  const porNombre = new Map<string, number[]>();
  validadas.forEach((v, i) => {
    if (!v.ok) return;
    const lista = porNombre.get(normalizar(v.fila.nombre)) ?? [];
    lista.push(i);
    porNombre.set(normalizar(v.fila.nombre), lista);
  });

  const out = validadas.map((v) => (v.ok ? { ok: true as const, fila: { ...v.fila } } : v));

  for (const indices of porNombre.values()) {
    const de = (i: number) => (out[i].ok ? out[i].fila : null);
    const conEtiqueta = indices.filter((i) => {
      const fila = de(i);
      return fila && etiquetaDe(fila);
    });
    if (conEtiqueta.length < 2) continue;

    const unicas = new Map<string, number>();
    const duplicadas: number[] = [];
    for (const i of conEtiqueta) {
      const clave = etiquetaDe(de(i)!)!.toLowerCase();
      if (unicas.has(clave)) duplicadas.push(i);
      else unicas.set(clave, i);
    }
    for (const i of duplicadas) out[i] = { ok: false, errores: ["variante"] };
    if (unicas.size < 2) continue;

    const grupo = crypto.randomUUID();
    const indicesGrupo = [...unicas.values()].slice(0, MAXIMO_VARIANTES);
    const opciones = opcionesDe(indicesGrupo.map((i) => de(i)!));
    for (const i of [...unicas.values()].slice(MAXIMO_VARIANTES)) {
      out[i] = { ok: false, errores: ["variantes"] };
    }
    const enGrupo = new Set(indicesGrupo);
    for (const i of indices) {
      const v = out[i];
      if (!v.ok) continue;
      if (!enGrupo.has(i)) {
        out[i] = { ok: false, errores: ["faltaVariante"] };
        continue;
      }
      const desdeColumna = !!v.fila.varianteColumna;
      v.fila.etiqueta = etiquetaDe(v.fila);
      v.fila.grupo = grupo;
      v.fila.opcionesVariante = opciones;
      if (!desdeColumna) {
        v.fila.detalles = v.fila.detalles.filter((d) => d.nombre !== "Talla" && d.nombre !== "Color");
      }
    }
  }
  return marcarCodigosRepetidos(out);
}

/** Dos filas del archivo con el mismo código propio o el mismo código de barras: la primera vale, las demás son error. */
export function marcarCodigosRepetidos(filas: ResultadoFila[]): ResultadoFila[] {
  const vistos = new Set<string>();
  return filas.map((r) => {
    if (!r.ok) return r;
    const claves = [
      r.fila.sku ? `sku:${normalizar(r.fila.sku)}` : null,
      r.fila.codigoBarras ? `barras:${r.fila.codigoBarras}` : null,
    ].filter((c): c is string => c !== null);
    if (claves.some((c) => vistos.has(c))) return { ok: false as const, errores: ["codigoRepetido" as const] };
    claves.forEach((c) => vistos.add(c));
    return r;
  });
}

function opcionesDe(miembros: FilaImportable[]): string[] {
  if (miembros.some((m) => m.varianteColumna)) return ["Variante"];
  return [
    miembros.some((m) => m.talla) ? "Talla" : null,
    miembros.some((m) => m.color) ? "Color" : null,
  ].filter((o): o is string => o !== null);
}

/** Nombre que se guarda: con la etiqueta pegada si es variante. */
export function nombreParaGuardar(fila: FilaImportable): string {
  if (!fila.etiqueta) return fila.nombre;
  const full = nombreConVariante(fila.nombre, fila.etiqueta);
  if (full.length <= MAX_NOMBRE) return full;
  const maxBase = MAX_NOMBRE - SEPARADOR_VARIANTE.length - fila.etiqueta.length;
  return nombreConVariante(fila.nombre.slice(0, Math.max(1, maxBase)), fila.etiqueta);
}

/** Un producto que el negocio ya tiene con código propio o de barras; el importador lo compara con las filas del archivo. */
export type ProductoConCodigo = { id: string; sku: string | null; barras: string | null };
export type Existentes = { porSku: Map<string, ProductoConCodigo>; porBarras: Map<string, ProductoConCodigo> };

export function crearExistentes(productos: readonly ProductoConCodigo[]): Existentes {
  const e: Existentes = { porSku: new Map(), porBarras: new Map() };
  for (const p of productos) {
    if (p.sku) e.porSku.set(normalizar(p.sku), p);
    if (p.barras) e.porBarras.set(p.barras, p);
  }
  return e;
}

/** Qué pasa con una fila buena: se crea, actualiza el producto que ya existe (mismo código propio) o se deja fuera. */
export type Destino =
  | { tipo: "crear" }
  | { tipo: "actualizar"; id: string }
  | { tipo: "omitir"; motivo: "skuEnUso" | "barrasEnUso" };

export function destinoDeFila(fila: FilaImportable, existentes: Existentes, actualizar: boolean): Destino {
  const igualSku = fila.sku ? existentes.porSku.get(normalizar(fila.sku)) : undefined;
  const dueñoDeBarras = fila.codigoBarras ? existentes.porBarras.get(fila.codigoBarras) : undefined;
  if (igualSku) {
    if (!actualizar) return { tipo: "omitir", motivo: "skuEnUso" };
    // Su código de barras no puede ser el de otro producto
    if (dueñoDeBarras && dueñoDeBarras.id !== igualSku.id) return { tipo: "omitir", motivo: "barrasEnUso" };
    return { tipo: "actualizar", id: igualSku.id };
  }
  if (dueñoDeBarras) return { tipo: "omitir", motivo: "barrasEnUso" };
  return { tipo: "crear" };
}
