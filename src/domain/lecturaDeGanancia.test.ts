import { describe, expect, it } from "vitest";
import { aCentavos } from "./dinero";
import { lecturaDeGanancia } from "./lecturaDeGanancia";

const c = aCentavos;

describe("lecturaDeGanancia", () => {
  it("sin precio o sin costo no hay nada que leer", () => {
    expect(lecturaDeGanancia(null, c(3))).toEqual({ tipo: "vacio" });
    expect(lecturaDeGanancia(c(5), null)).toEqual({ tipo: "vacio" });
  });

  it("si cuesta más de lo que se vende, pierde y propone un precio", () => {
    const r = lecturaDeGanancia(c(5), c(8));
    expect(r.tipo).toBe("pierde");
    if (r.tipo === "pierde") {
      expect(r.perdida).toBe(300);
      // con $8 de costo y 30 % de margen, el precio tiene que pasar de $11.42 (se redondea a $0.50)
      expect(r.sugerido).toBe(1150);
    }
  });

  it("con un margen muy bajo, avisa que es poco", () => {
    const r = lecturaDeGanancia(c(10), c(9));
    expect(r).toMatchObject({ tipo: "poco", ganancia: 100, margen: 10 });
  });

  it("con un margen normal, está bien", () => {
    expect(lecturaDeGanancia(c(5), c(3))).toMatchObject({ tipo: "bien", ganancia: 200, margen: 40 });
  });
});
