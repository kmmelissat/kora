import { describe, expect, it } from "vitest";
import { limpiarNombre, mismaCategoria, proponerExplorar, resolverNombres } from "./nombres";

describe("limpiarNombre", () => {
  it("quita espacios de más y corta a 40", () => {
    expect(limpiarNombre("  Cases   de  cuero ")).toBe("Cases de cuero");
    expect(limpiarNombre("x".repeat(60))).toHaveLength(40);
    expect(limpiarNombre(null)).toBe("");
  });
});

describe("mismaCategoria", () => {
  it("no distingue mayúsculas ni tildes", () => {
    expect(mismaCategoria("cases", "Cases")).toBe(true);
    expect(mismaCategoria("Audífonos", "audifonos")).toBe(true);
  });

  it("junta singular y plural", () => {
    expect(mismaCategoria("Case", "Cases")).toBe(true);
    expect(mismaCategoria("Protector", "Protectores")).toBe(true);
    expect(mismaCategoria("Cable", "Cables")).toBe(true);
  });

  it("no junta lo que es distinto", () => {
    expect(mismaCategoria("Cables", "Cargadores")).toBe(false);
    expect(mismaCategoria("Gas", "Ga")).toBe(false);
  });
});

describe("resolverNombres", () => {
  const existentes = [
    { id: "1", nombre: "Cases" },
    { id: "2", nombre: "Cables" },
  ];

  it("reconoce las que ya existen con su nombre de siempre", () => {
    expect(resolverNombres(["cases", "CABLE"], existentes)).toEqual([
      { tipo: "existe", nombre: "Cases", id: "1" },
      { tipo: "existe", nombre: "Cables", id: "2" },
    ]);
  });

  it("crea las nuevas y junta las que se repiten entre ellas", () => {
    expect(resolverNombres(["Protectores", "protector", "Audio"], existentes)).toEqual([
      { tipo: "nueva", nombre: "Protectores" },
      { tipo: "nueva", nombre: "Protectores" },
      { tipo: "nueva", nombre: "Audio" },
    ]);
  });

  it("lo vacío no es categoría", () => {
    expect(resolverNombres(["", "  ", null, undefined], existentes)).toEqual(Array(4).fill({ tipo: "ninguna" }));
  });
});

describe("proponerExplorar", () => {
  it("usa las palabras clave del catálogo", () => {
    expect(proponerExplorar("Fundas")).toBe("Celulares y fundas");
    expect(proponerExplorar("Cosas raras")).toBeNull();
  });
});

describe("proponerExplorar con el rubro del negocio", () => {
  it("sin rubro, «Accesorios» cae en ropa; con el rubro de tecnología y solo ese rubro, queda sin vincular", () => {
    expect(proponerExplorar("Accesorios")).toBe("Otra ropa y accesorios");
    expect(proponerExplorar("Accesorios", "tecnologia", true)).toBeNull();
  });

  it("busca primero en el rubro y sigue en los demás si no hay nada ahí", () => {
    expect(proponerExplorar("Cables", "tecnologia")).toBe("Cargadores y cables");
    expect(proponerExplorar("Vestidos", "tecnologia")).toBe("Vestidos y faldas");
  });
});
