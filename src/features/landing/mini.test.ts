import { describe, expect, it } from "vitest";
import { avance, llenado, tecleado } from "./mini";

describe("cuentas de las miniaturas", () => {
  it("llenado queda entre 0 y 100", () => {
    expect(llenado(3, 12)).toBe(25);
    expect(llenado(20, 12)).toBe(100);
    expect(llenado(-1, 12)).toBe(0);
  });
  it("avance de un recorrido de 4 pasos con el tercero activo", () => {
    expect(avance(2, 4)).toBe(67);
    expect(avance(0, 4)).toBe(0);
    expect(avance(3, 4)).toBe(100);
  });
  it("tecleado muestra solo las letras escritas", () => {
    expect(tecleado("tu-tienda", 0)).toBe("");
    expect(tecleado("tu-tienda", 3.4)).toBe("tu-");
    expect(tecleado("tu-tienda", 99)).toBe("tu-tienda");
    expect(tecleado("tu-tienda", -2)).toBe("");
  });
});
