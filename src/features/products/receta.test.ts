import { describe, expect, it } from "vitest";
import { claveDeMaterial, leerReceta, recetaDeOpcion } from "./receta";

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

describe("recetaDeOpcion", () => {
  const base = { rinde: 2, lineas: [{ nombre: "Harina", unidad: "kg", precio: 120, cantidad: 0.5 }] };
  const extras = JSON.stringify({ Fresa: [{ nombre: "Fresas", unidad: "kg", precio: 600, cantidad: 0.3 }] });

  it("suma lo que lleva de más la opción a la receta base", () => {
    const r = recetaDeOpcion(base, extras, "Fresa");
    expect(r?.rinde).toBe(2);
    expect(r?.lineas.map((l) => l.nombre)).toEqual(["Harina", "Fresas"]);
  });

  it("una opción sin extras usa solo la base", () => {
    expect(recetaDeOpcion(base, extras, "Vainilla")?.lineas).toHaveLength(1);
  });

  it("si los extras no se entienden, usa la base", () => {
    expect(recetaDeOpcion(base, "no es json", "Fresa")?.lineas).toHaveLength(1);
  });
});
