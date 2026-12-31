import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { parseXlsx, pareceXlsx } from "./xlsx";
import { proponerMapeo, resolverVariantes, validarFila } from "./mapeo";

// La plantilla que se descarga tiene que poder leerla el propio importador, sin tocar nada
describe("plantilla de Excel", () => {
  const bytes = readFileSync("public/plantilla-productos.xlsx");
  const buf = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;

  it("es un .xlsx que el importador reconoce", () => {
    expect(pareceXlsx(buf)).toBe(true);
  });

  it("se lee entera: todas las columnas se reconocen y todas las filas sirven", async () => {
    const [encabezados, ...filas] = await parseXlsx(buf);
    const mapeo = proponerMapeo(encabezados);
    expect(Object.keys(mapeo)).toHaveLength(encabezados.length);
    const resultado = resolverVariantes(filas.map((f) => validarFila(f, mapeo)));
    expect(filas.length).toBeGreaterThanOrEqual(3);
    expect(resultado.every((r) => r.ok)).toBe(true);
  });
});
