import { describe, expect, it } from "vitest";
import { ALTO, ANCHO, DIAS, curva } from "./curva";

describe("curva de la ganancia de la portada", () => {
  it("empieza en el borde izquierdo, termina en el derecho y no se sale del cuadro", () => {
    const { d, fin } = curva(DIAS);
    expect(d.startsWith("M0,")).toBe(true);
    expect(fin[0]).toBe(ANCHO);
    expect(fin[1]).toBeGreaterThanOrEqual(0);
    expect(fin[1]).toBeLessThanOrEqual(ALTO);
  });

  it("el día más alto queda más arriba que el más bajo", () => {
    const { fin } = curva([10, 100]);
    expect(fin[1]).toBeLessThan(ALTO / 2);
  });
});
