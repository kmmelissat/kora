import { describe, expect, it } from "vitest";
import { etiquetaLarga, leerVariantesDeLote, variantesDeOpciones } from "./variantesDeLote";

describe("variantesDeOpciones", () => {
  it("si el cruce se pasa del tope por una opción supuesta, arma solo con la que se ve", () => {
    const v = variantesDeOpciones([
      { nombre: "Diseño", valores: ["A", "B", "C", "D", "E", "F"] },
      { nombre: "Modelo", valores: ["1", "2", "3", "4", "5", "6"], sugerida: true },
    ]);
    expect(v?.nombres).toEqual(["Diseño"]);
    expect(v?.filas).toHaveLength(6);
  });

  it("si la opción que se pasa del tope no es supuesta, no arma la tabla", () => {
    expect(
      variantesDeOpciones([
        { nombre: "Diseño", valores: ["A", "B", "C", "D", "E", "F"] },
        { nombre: "Modelo", valores: ["1", "2", "3", "4", "5", "6"] },
      ]),
    ).toBeNull();
  });

  it("cruza las opciones y deja cada fila vacía", () => {
    const v = variantesDeOpciones([
      { nombre: "Modelo", valores: ["iPhone 13"] },
      { nombre: "Lunares", valores: ["Chiquitos", "Medianos", "Grandes"] },
    ]);
    expect(v?.nombres).toEqual(["Modelo", "Lunares"]);
    expect(v?.filas.map((f) => f.etiqueta)).toEqual(["iPhone 13 · Chiquitos", "iPhone 13 · Medianos", "iPhone 13 · Grandes"]);
    expect(v?.filas[0]).toEqual({ etiqueta: "iPhone 13 · Chiquitos", precio: "", cantidad: "", compra: "", sku: "" });
  });

  it("con una sola combinación no hay variantes", () => {
    expect(variantesDeOpciones([{ nombre: "Color", valores: ["Rosa"] }])).toBeNull();
    expect(variantesDeOpciones([])).toBeNull();
  });

  it("con demasiadas combinaciones para una tabla tampoco", () => {
    const muchas = Array.from({ length: 12 }, (_, i) => `v${i}`);
    expect(variantesDeOpciones([{ nombre: "A", valores: muchas }, { nombre: "B", valores: ["x", "y", "z"] }])).toBeNull();
  });

  it("ignora las opciones sin valores", () => {
    const v = variantesDeOpciones([{ nombre: "Talla", valores: [] }, { nombre: "Color", valores: ["Rojo", "Azul"] }]);
    expect(v?.nombres).toEqual(["Color"]);
    expect(v?.filas).toHaveLength(2);
  });
});

describe("leerVariantesDeLote", () => {
  const fila = { etiqueta: "Rosa", precio: " 12 ", cantidad: "2", compra: "", sku: "A-1" };

  it("lee filas con la forma esperada y limpia los espacios", () => {
    const v = leerVariantesDeLote({ nombres: ["Color"], filas: [fila, { ...fila, etiqueta: "Azul" }] });
    expect(v?.filas[0].precio).toBe("12");
    expect(v?.nombres).toEqual(["Color"]);
  });

  it("rechaza lo que no es un objeto o trae menos de dos filas", () => {
    expect(leerVariantesDeLote(null)).toBeNull();
    expect(leerVariantesDeLote("x")).toBeNull();
    expect(leerVariantesDeLote({ nombres: [], filas: [fila] })).toBeNull();
    expect(leerVariantesDeLote({ nombres: [], filas: [fila, 3] })).toBeNull();
  });

  it("avisa de una etiqueta que no cabe", () => {
    const v = leerVariantesDeLote({ nombres: [], filas: [{ ...fila, etiqueta: "x".repeat(80) }, fila] });
    expect(v && etiquetaLarga(v)).toHaveLength(80);
  });
});
