import { describe, expect, it } from "vitest";
import { claveDeMaterial, leerReceta } from "./receta";

const linea = { nombre: "Harina", unidad: "kg", precio: 120, cantidad: 0.5 };

describe("leerReceta", () => {
  it("lee una receta completa", () => {
    expect(leerReceta(JSON.stringify({ rinde: 12, lineas: [linea] }))).toEqual({ rinde: 12, lineas: [linea] });
  });

  it("limpia los espacios de los nombres", () => {
    const r = leerReceta(JSON.stringify({ rinde: 2, lineas: [{ ...linea, nombre: "  Harina ", unidad: " kg " }] }));
    expect(r?.lineas[0]).toMatchObject({ nombre: "Harina", unidad: "kg" });
  });

  it("devuelve null si falta algo o no se entiende", () => {
    const malos = [
      undefined,
      "",
      "no es json",
      "null",
      JSON.stringify({ rinde: 0, lineas: [linea] }),
      JSON.stringify({ rinde: 1.5, lineas: [linea] }),
      JSON.stringify({ rinde: 2, lineas: [] }),
      JSON.stringify({ rinde: 2, lineas: [{ ...linea, nombre: "" }] }),
      JSON.stringify({ rinde: 2, lineas: [{ ...linea, cantidad: 0 }] }),
      JSON.stringify({ rinde: 2, lineas: [{ ...linea, precio: -1 }] }),
      JSON.stringify({ rinde: 2, lineas: [{ ...linea, precio: 1.5 }] }),
    ];
    for (const m of malos) expect(leerReceta(m)).toBeNull();
  });
});

describe("claveDeMaterial", () => {
  it("ignora mayúsculas y espacios de los lados", () => {
    expect(claveDeMaterial("  Harina ")).toBe(claveDeMaterial("harina"));
  });
});
