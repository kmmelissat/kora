import { describe, expect, it } from "vitest";
import { FICHA_VENTA_VACIA, leerFichaVenta, MAX_BARRAS, MAX_SKU, tieneFichaVenta, valoresDeFichaVenta } from "./fichaVenta";

describe("leerFichaVenta", () => {
  it("sin nada escrito, todo queda como de costumbre", () => {
    expect(leerFichaVenta({})).toEqual(FICHA_VENTA_VACIA);
    expect(tieneFichaVenta(leerFichaVenta({ sku: "  ", codigo_barras: "" }))).toBe(false);
  });

  it("recorta espacios y largos", () => {
    const f = leerFichaVenta({ sku: ` ${"A".repeat(MAX_SKU + 10)} `, codigo_barras: ` ${"7".repeat(MAX_BARRAS + 5)}` });
    expect(f.sku).toHaveLength(MAX_SKU);
    expect(f.codigoBarras).toHaveLength(MAX_BARRAS);
  });

  it("el IVA solo está prendido con «on»", () => {
    expect(leerFichaVenta({ incluye_iva: "on" }).incluyeIva).toBe(true);
    expect(leerFichaVenta({ incluye_iva: "true" }).incluyeIva).toBe(false);
    expect(leerFichaVenta({}).incluyeIva).toBe(false);
  });

  it("con cualquiera de los cuatro campos hay algo que guardar", () => {
    expect(tieneFichaVenta({ ...FICHA_VENTA_VACIA, sku: "X" })).toBe(true);
    expect(tieneFichaVenta({ ...FICHA_VENTA_VACIA, incluyeIva: true })).toBe(true);
    expect(tieneFichaVenta({ ...FICHA_VENTA_VACIA, codigoBarras: "1" })).toBe(true);
    expect(tieneFichaVenta({ ...FICHA_VENTA_VACIA, unidad: "libra" })).toBe(true);
  });
});

describe("valoresDeFichaVenta", () => {
  it("devuelve lo que el formulario espera, y el IVA solo si está prendido", () => {
    expect(valoresDeFichaVenta({ sku: "A1", incluyeIva: true, codigoBarras: "123", unidad: "kilo" })).toEqual({ sku: "A1", codigo_barras: "123", unidad: "kilo", incluye_iva: "on" });
    expect(valoresDeFichaVenta(FICHA_VENTA_VACIA)).toEqual({ sku: "", codigo_barras: "", unidad: "" });
  });
});
