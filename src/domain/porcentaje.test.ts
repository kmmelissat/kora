import { describe, expect, it } from "vitest";
import { porcentaje, porcentajeDescuento, promedioDeMontos, variacion } from "./porcentaje";

describe("porcentaje", () => {
  it("redondea al entero", () => {
    expect(porcentaje(30, 120)).toBe(25);
    expect(porcentaje(1, 3)).toBe(33);
  });
  it("sin total no hay porcentaje", () => {
    expect(porcentaje(5, 0)).toBeNull();
    expect(porcentaje(5, -10)).toBeNull();
  });
});

describe("porcentajeDescuento", () => {
  it("dice cuánto bajó el precio", () => {
    expect(porcentajeDescuento(4000, 3000)).toBe(25);
    expect(porcentajeDescuento(2999, 1999)).toBe(33);
  });
  it("sin precio anterior es 0", () => {
    expect(porcentajeDescuento(0, 1000)).toBe(0);
  });
});

describe("variacion", () => {
  it("lleva el signo", () => {
    expect(variacion(80, 100)).toBe(-20);
    expect(variacion(150, 100)).toBe(50);
    expect(variacion(10, 0)).toBeNull();
  });
});

describe("promedioDeMontos", () => {
  it("redondea al centavo", () => {
    expect(promedioDeMontos([1000, 2001])).toBe(1501);
    expect(promedioDeMontos([])).toBeNull();
  });
});
