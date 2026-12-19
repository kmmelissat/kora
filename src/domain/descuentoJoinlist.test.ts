import { describe, expect, it } from "vitest";
import { descuentoJoinlistValido, precioConDescuentoJoinlist, rebajaJoinlist } from "./descuentoJoinlist";

describe("descuento de la joinlist", () => {
  it("un porcentaje rebaja una parte del precio", () => {
    expect(precioConDescuentoJoinlist(1000, { tipo: "porcentaje", valor: 30, meses: 3 })).toBe(700);
  });
  it("un monto rebaja dólares fijos y nunca deja el precio en negativo", () => {
    expect(rebajaJoinlist(1000, { tipo: "monto", valor: 4, meses: null })).toBe(400);
    expect(precioConDescuentoJoinlist(300, { tipo: "monto", valor: 5, meses: null })).toBe(0);
  });
  it("valida porcentaje, monto y meses", () => {
    expect(descuentoJoinlistValido({ tipo: "porcentaje", valor: 100, meses: null })).toBe(true);
    expect(descuentoJoinlistValido({ tipo: "porcentaje", valor: 101, meses: null })).toBe(false);
    expect(descuentoJoinlistValido({ tipo: "monto", valor: 2.5, meses: 1 })).toBe(true);
    expect(descuentoJoinlistValido({ tipo: "monto", valor: 2.555, meses: 1 })).toBe(false);
    expect(descuentoJoinlistValido({ tipo: "monto", valor: 0, meses: null })).toBe(false);
    expect(descuentoJoinlistValido({ tipo: "porcentaje", valor: 10, meses: 0 })).toBe(false);
  });
});
