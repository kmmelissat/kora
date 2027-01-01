import { describe, expect, it } from "vitest";
import { resumenGananciaPorOpcion } from "./gananciaVariantes";

describe("resumenGananciaPorOpcion", () => {
  it("da el rango de ganancia y de margen entre las opciones", () => {
    const r = resumenGananciaPorOpcion([
      { precio: 2500, costo: 1400 },
      { precio: 3000, costo: 1400 },
    ]);
    expect(r).toMatchObject({ total: 2, conCosto: 2, precioDesde: 2500, precioHasta: 3000, ganaDesde: 1100, ganaHasta: 1600, margenDesde: 44, margenHasta: 53, hayPerdida: false });
  });

  it("suma lo que comparten todas las opciones al costo de cada una", () => {
    const r = resumenGananciaPorOpcion([{ precio: 2500, costo: 1400 }], [150, 50]);
    expect(r?.ganaDesde).toBe(900);
    expect(r?.margenDesde).toBe(36);
  });

  it("las opciones sin precio o sin costo no cuentan, pero sí en el total", () => {
    const r = resumenGananciaPorOpcion([
      { precio: 2500, costo: 1400 },
      { precio: 2500, costo: null },
      { precio: null, costo: 1000 },
    ]);
    expect(r?.total).toBe(3);
    expect(r?.conCosto).toBe(1);
  });

  it("avisa si alguna se vende con pérdida", () => {
    const r = resumenGananciaPorOpcion([
      { precio: 1000, costo: 1500 },
      { precio: 3000, costo: 1000 },
    ]);
    expect(r?.hayPerdida).toBe(true);
    expect(r?.ganaDesde).toBe(-500);
    expect(r?.margenDesde).toBe(-50);
  });

  it("sin ninguna opción calculable, no hay resumen", () => {
    expect(resumenGananciaPorOpcion([])).toBeNull();
    expect(resumenGananciaPorOpcion([{ precio: 2500, costo: null }])).toBeNull();
  });
});
