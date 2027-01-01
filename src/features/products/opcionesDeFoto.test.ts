import { describe, expect, it } from "vitest";
import { opcionesCiertas } from "./opcionesDeFoto";

const op = (nombre: string, valores: string[], seLee = false) => ({ nombre, valores, seLee });

describe("opcionesCiertas", () => {
  it("deja el diseño o el color que se ven aunque no estén escritos", () => {
    const r = opcionesCiertas([op("Diseño", ["Lunares grandes", "Lunares pequeños"]), op("Color", ["Rosa", "Celeste"])]);
    expect(r).toHaveLength(2);
    expect(r.every((o) => !o.sugerida)).toBe(true);
  });

  it("quita una talla o un tamaño que no se lee escrito, pero los acepta si se leen", () => {
    expect(opcionesCiertas([op("Talla", ["S", "M"]), op("Tamaño", ["Chico", "Grande"])])).toEqual([]);
    expect(opcionesCiertas([op("Talla", ["S", "M", "L"], true)])).toHaveLength(1);
  });

  it("el modelo del aparato se queda aunque no se lea, marcado como sugerido", () => {
    const r = opcionesCiertas([op("Modelo", ["iPhone 13", "iPhone 15 Pro"])]);
    expect(r).toEqual([{ nombre: "Modelo", valores: ["iPhone 13", "iPhone 15 Pro"], sugerida: true }]);
    expect(opcionesCiertas([op("modelo", ["iPhone 15", "iPhone 16"], true)])[0].sugerida).toBe(false);
  });

  it("si los modelos salen de la lista que la persona escribió en su tienda, no son una suposición", () => {
    const contexto = "Vendo cases para iPhone. Modelos: iPhone 15, iPhone 16 Pro.";
    expect(opcionesCiertas([op("Modelo", ["iPhone 15", "iPhone 16 Pro"])], contexto)[0].sugerida).toBe(false);
    expect(opcionesCiertas([op("Modelo", ["iPhone 15", "iPhone 13"])], contexto)[0].sugerida).toBe(true);
    expect(opcionesCiertas([op("Modelo", ["iPhone 15", "iPhone 13"])], "")[0].sugerida).toBe(true);
  });

  it("quita los valores que describen el aparato por sus cámaras", () => {
    expect(opcionesCiertas([op("Modelo", ["iPhone con triple cámara", "iPhone con cámara simple", "iPhone con doble cámara"])])).toEqual([]);
    const r = opcionesCiertas([op("Modelo", ["iPhone 13", "iPhone con triple cámara", "iPhone 15 Pro"])]);
    expect(r[0].valores).toEqual(["iPhone 13", "iPhone 15 Pro"]);
  });

  it("pide al menos dos valores, no pasa de tres opciones ni de doce valores", () => {
    expect(opcionesCiertas([op("Color", ["Rosa"])])).toEqual([]);
    expect(opcionesCiertas([op("A", ["1", "2"]), op("B", ["1", "2"]), op("C", ["1", "2"]), op("D", ["1", "2"])])).toHaveLength(3);
    const muchos = Array.from({ length: 20 }, (_, i) => `iPhone ${i}`);
    expect(opcionesCiertas([op("Modelo", muchos)])[0].valores).toHaveLength(12);
  });
});
