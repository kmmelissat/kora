import { repartir, type Centavos } from "./dinero";

/**
 * Reponer: costo unitario promedio ponderado entre lo que hay y lo que llega.
 * `enExistencia` son las unidades que todavía tienes (no vendidas).
 */
export function costoPromedio(
  enExistencia: number,
  costoActual: Centavos,
  llegan: number,
  costoNuevo: Centavos,
): Centavos {
  const total = enExistencia + llegan;
  if (total <= 0) return 0;
  return Math.round((enExistencia * costoActual + llegan * costoNuevo) / total);
}

export type DesgloseCosto = {
  compra?: Centavos;
  envio?: Centavos;
  importacion?: Centavos;
  mano_obra?: Centavos;
  otro?: Centavos;
};

export type FilaCosto = { tipo: keyof DesgloseCosto; monto: Centavos; porUnidad: boolean };

/** Arma el desglose por unidad desde los costos guardados. Un costo "total" se divide entre la cantidad. */
export function desgloseDeFilas(filas: FilaCosto[], cantidad: number): DesgloseCosto | undefined {
  if (!filas.length) return undefined;
  const desglose: DesgloseCosto = {};
  for (const f of filas) {
    const unitario = f.porUnidad ? f.monto : Math.round(f.monto / Math.max(cantidad, 1));
    desglose[f.tipo] = (desglose[f.tipo] ?? 0) + unitario;
  }
  return desglose;
}

/** Costo unitario real: suma de todos los rubros. Devuelve null si no hay ninguno. */
export function costoUnitario(d: DesgloseCosto | undefined): Centavos | null {
  if (!d) return null;
  const valores = [d.compra, d.envio, d.importacion, d.mano_obra, d.otro].filter(
    (v): v is Centavos => v !== undefined,
  );
  return valores.length ? valores.reduce((a, b) => a + b, 0) : null;
}

/**
 * Reparte el costo total de un lote entre sus piezas, en partes iguales. Los centavos que no dividen
 * exacto van de a uno a las primeras piezas, así la suma siempre da el total (nunca se pierde un centavo).
 */
export function repartirCostoTotal(total: Centavos, partes: number): Centavos[] {
  if (!Number.isInteger(partes) || partes < 1 || total < 0) return [];
  const base = Math.floor(total / partes);
  const sobran = total - base * partes;
  return Array.from({ length: partes }, (_, i) => base + (i < sobran ? 1 : 0));
}

export type MontosPorRubro = Partial<Record<keyof DesgloseCosto, Centavos>>;

/** Cómo cuenta el costo quien vende: lo que costó cada una, lo que pagó por todas, o lo que gasta en una tanda. */
export type RespuestaDeCosto =
  | { modo: "unidad"; montos: MontosPorRubro }
  | { modo: "total"; montos: MontosPorRubro; unidades: number }
  | { modo: "tanda"; rinde: number; materiales: readonly Centavos[]; tiempo?: Centavos; otros?: Centavos };

/**
 * El costo de cada una por rubro, sea cual sea la forma de contarlo. Un total se divide entre las unidades (o lo que rinde la
 * tanda) y se redondea al centavo; los rubros sin monto no aparecen.
 */
export function costosPorUnidad(r: RespuestaDeCosto): DesgloseCosto {
  const entre = (total: Centavos, partes: number): Centavos => Math.round(total / Math.max(Math.floor(partes) || 1, 1));
  if (r.modo === "unidad") return { ...r.montos };
  if (r.modo === "total") {
    const d: DesgloseCosto = {};
    for (const [tipo, monto] of Object.entries(r.montos) as [keyof DesgloseCosto, Centavos][]) d[tipo] = entre(monto, r.unidades);
    return d;
  }
  const materiales = r.materiales.reduce((suma, m) => suma + m, 0);
  return {
    ...(materiales > 0 ? { compra: entre(materiales, r.rinde) } : {}),
    ...(r.tiempo !== undefined ? { mano_obra: entre(r.tiempo, r.rinde) } : {}),
    ...(r.otros !== undefined ? { otro: entre(r.otros, r.rinde) } : {}),
  };
}

/** Una cantidad escrita con palabras de la cocina: «2», «0,5» o «1/4». null si no se entiende o no es mayor que cero. */
export function leerCantidad(texto: string): number | null {
  const t = texto.trim().replace(",", ".");
  const fraccion = /^(\d+)\s*\/\s*(\d+)$/.exec(t);
  const n = fraccion ? Number(fraccion[1]) / Number(fraccion[2]) : /^(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : Number.NaN;
  return Number.isFinite(n) && n > 0 && n <= 1_000_000 ? n : null;
}

/** Lo que cuesta lo que se usó de un material: el precio de una unidad por la cantidad usada, al centavo. */
export const costoDeMaterial = (precio: Centavos, cantidad: number): Centavos =>
  Math.round(precio * (Number.isFinite(cantidad) && cantidad > 0 ? cantidad : 0));

/** Un material usado: lo que cuesta una unidad suya y cuánto se usó. */
export type LineaDeCosto = { precio: Centavos; cantidad: number };

/** El costo de compra de cada unidad de una receta: lo que cuestan los materiales de la tanda entre lo que rinde. */
export function costoDeReceta(lineas: readonly LineaDeCosto[], rinde: number): Centavos {
  const total = lineas.reduce((suma, l) => suma + costoDeMaterial(l.precio, l.cantidad), 0);
  return Math.round(total / Math.max(Math.floor(rinde) || 1, 1));
}

/** El costo de compra de una opción (un sabor, una talla): el de la receta base más lo que lleva de más, entre lo que rinde. */
export const costoDeOpcion = (base: Centavos, extras: readonly LineaDeCosto[], rinde: number): Centavos => base + costoDeReceta(extras, rinde);

export type PiezaDeLote = { cantidad: number; precio: Centavos };

/**
 * Reparte lo que costó una compra entre las piezas que trajo: cada rubro (productos, envío, importación, otros) se divide
 * según las unidades de cada pieza o según su valor (precio × unidades), sin perder un centavo. Devuelve el costo de cada
 * unidad por rubro, y cuánto de la compra le tocó a cada pieza en total (lo que salió de la cuenta).
 *
 * Si cada pieza costó distinto, `propios` trae lo que costó cada unidad de la compra de cada una (null si no se sabe): eso va
 * directo a esa pieza, y lo demás (envío, importación y otros) se sigue repartiendo entre todas.
 */
export function repartirCostosDeLote(compra: {
  montos: MontosPorRubro;
  segun: "unidades" | "valor";
  piezas: readonly PiezaDeLote[];
  propios?: readonly (Centavos | null)[];
}): { porUnidad: DesgloseCosto[]; compartido: Centavos[] } {
  const { piezas } = compra;
  const pesos = piezas.map((p) => (compra.segun === "valor" ? p.precio * p.cantidad : p.cantidad));
  const porUnidad: DesgloseCosto[] = piezas.map(() => ({}));
  const compartido: Centavos[] = piezas.map(() => 0);
  for (const [tipo, total] of Object.entries(compra.montos) as [keyof DesgloseCosto, Centavos | undefined][]) {
    if (!total || total <= 0) continue;
    repartir(total, piezas.length, pesos).forEach((parte, i) => {
      porUnidad[i][tipo] = Math.round(parte / Math.max(piezas[i].cantidad, 1));
      compartido[i] += parte;
    });
  }
  compra.propios?.forEach((costo, i) => {
    if (costo === null || costo === undefined || costo <= 0 || !piezas[i]) return;
    porUnidad[i].compra = (porUnidad[i].compra ?? 0) + costo;
    compartido[i] += costo * piezas[i].cantidad;
  });
  return { porUnidad, compartido };
}

/** Lo que te queda si vendes todo el lote: lo que cobrarías por todas las unidades menos lo que costó la compra. */
export function gananciaDeLote(piezas: readonly PiezaDeLote[], compartido: readonly Centavos[]): Centavos {
  const ventas = piezas.reduce((suma, p) => suma + p.precio * p.cantidad, 0);
  return ventas - compartido.reduce((suma, c) => suma + c, 0);
}
