import { describe, expect, it } from "vitest";
import { leerFilas, validarFilas, type FilaEdicion } from "./edicionGrupo";

const fila = (cambios: Partial<FilaEdicion> = {}): FilaEdicion => ({ id: "a", etiqueta: "M", precio: "12", cantidad: "3", compra: "", fotos: [], sku: "", barras: "", ...cambios });

describe("leerFilas", () => {
  it("lee el JSON y descarta lo que no tiene forma de fila", () => {
    expect(leerFilas('[{"id":"a","etiqueta":"M","precio":12,"cantidad":"3","compra":"","fotos":["x"]}, 5]')).toEqual([
      { id: "a", etiqueta: "M", precio: "12", cantidad: "3", compra: "", fotos: ["x"], sku: "", barras: "" },
    ]);
    expect(leerFilas('[{"etiqueta":"M","sku":"CASE-M","barras":"7501"}]')[0]).toMatchObject({ sku: "CASE-M", barras: "7501" });
    expect(leerFilas("no es json")).toEqual([]);
  });
});

describe("validarFilas", () => {
  it("convierte precios y costos a centavos", () => {
    const r = validarFilas([fila({ compra: "4.5" }), fila({ id: null, etiqueta: "L", precio: "13.50", cantidad: "2" })], new Map());
    expect(r).toEqual({
      ok: true,
      filas: [
        { id: "a", etiqueta: "M", precio: 1200, cantidad: 3, compra: 450, fotos: [], sku: null, barras: null },
        { id: null, etiqueta: "L", precio: 1350, cantidad: 2, compra: null, fotos: [], sku: null, barras: null },
      ],
    });
  });

  it("guarda el código propio y el de barras de cada variante, y no deja repetir el de barras", () => {
    const r = validarFilas([fila({ sku: " CASE-M ", barras: "7501" }), fila({ id: null, etiqueta: "L", sku: "CASE-M" })], new Map());
    expect(r).toMatchObject({ ok: true, filas: [{ sku: "CASE-M", barras: "7501" }, { sku: "CASE-M", barras: null }] });
    expect(validarFilas([fila({ barras: "7501" }), fila({ id: "b", etiqueta: "L", barras: "7501" })], new Map())).toMatchObject({
      ok: false,
      error: { tipo: "barrasRepetidas", etiqueta: "L" },
    });
  });

  it("no deja nombres repetidos ni vacíos, ni filas sin precio", () => {
    expect(validarFilas([fila(), fila({ id: "b", etiqueta: " m " })], new Map())).toMatchObject({ ok: false, error: { tipo: "repetida" } });
    expect(validarFilas([fila({ etiqueta: " " })], new Map())).toMatchObject({ ok: false, error: { tipo: "etiqueta" } });
    expect(validarFilas([fila({ precio: "" })], new Map())).toMatchObject({ ok: false, error: { tipo: "precio" } });
  });

  it("un nombre largo (diseño · modelo · color) cabe hasta 60 letras; pasado eso dice cuál es", () => {
    const cabe = "Lunares chiquitos · iPhone 13 Pro Max · Rosa chicle"; // 51 letras
    expect(validarFilas([fila({ etiqueta: cabe })], new Map())).toMatchObject({ ok: true });
    const larga = "Lunares chiquitos de colores · iPhone 13 Pro Max · Rosa chicle";
    expect(validarFilas([fila({ etiqueta: larga })], new Map())).toMatchObject({ ok: false, error: { tipo: "larga", etiqueta: larga } });
  });

  it("una variante que ya existe puede quedar en 0, pero nunca por debajo de lo apartado o vendido; una nueva arranca en 1", () => {
    expect(validarFilas([fila({ cantidad: "0" })], new Map())).toMatchObject({ ok: true });
    expect(validarFilas([fila({ cantidad: "1" })], new Map([["a", 2]]))).toEqual({ ok: false, error: { tipo: "comprometidas", etiqueta: "M", minimo: 2 } });
    expect(validarFilas([fila({ id: null, cantidad: "0" })], new Map())).toMatchObject({ ok: false, error: { tipo: "cantidad" } });
  });

  it("un costo que no se entiende es error; vacío está bien", () => {
    expect(validarFilas([fila({ compra: "abc" })], new Map())).toMatchObject({ ok: false, error: { tipo: "costo" } });
  });
});
