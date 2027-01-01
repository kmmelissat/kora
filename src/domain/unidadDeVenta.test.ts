import { describe, expect, it } from "vitest";
import { UNIDAD_POR_DEFECTO, esUnidadDeVenta, sufijoDePrecio, unidadGuardable, type UnidadDeVenta } from "./unidadDeVenta";

describe("unidad de venta", () => {
  it("reconoce las unidades válidas", () => {
    expect(esUnidadDeVenta("libra")).toBe(true);
    expect(esUnidadDeVenta("galón")).toBe(false);
    expect(esUnidadDeVenta(null)).toBe(false);
  });

  it("lo de siempre no se guarda: es null", () => {
    expect(unidadGuardable(UNIDAD_POR_DEFECTO)).toBeNull();
    expect(unidadGuardable("")).toBeNull();
    expect(unidadGuardable("kilo")).toBe("kilo");
    expect(unidadGuardable("galón")).toBeNull();
  });

  it("el sufijo del precio solo sale si no es por unidad", () => {
    const por = Object.fromEntries(["unidad", "par", "docena", "paquete", "libra", "kilo", "metro", "litro"].map((u) => [u, { por: u === "unidad" ? "" : u }])) as Record<UnidadDeVenta, { por: string }>;
    expect(sufijoDePrecio("libra", por)).toBe(" / libra");
    expect(sufijoDePrecio("unidad", por)).toBe("");
    expect(sufijoDePrecio(null, por)).toBe("");
  });
});
