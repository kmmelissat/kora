import { describe, expect, it } from "vitest";
import { ponerTema, respuestaDeTema, temasContestados } from "./guiaContexto";

describe("guía de Sobre tu tienda", () => {
  it("lee la respuesta de una línea aunque la haya escrito la persona", () => {
    expect(respuestaDeTema("Vendo cases para Iphone\nLos nombres siempre con talla.", "Vendo ")).toBe("cases para Iphone");
    expect(respuestaDeTema("vendo ropa.", "Vendo ")).toBe("ropa");
    expect(respuestaDeTema("Mis clientes son mujeres", "Vendo ")).toBeNull();
  });

  it("agrega una línea nueva sin pisar lo que ya hay", () => {
    expect(ponerTema("Vendo ropa.", "Mis clientes son ", "mujeres", 1000)).toBe("Vendo ropa.\nMis clientes son mujeres.");
    expect(ponerTema("", "Vendo ", "fundas", 1000)).toBe("Vendo fundas.");
    expect(ponerTema("Vendo ropa.\n", "Mis clientes son ", "mujeres", 1000)).toBe("Vendo ropa.\nMis clientes son mujeres.");
  });

  it("reemplaza la línea del tema y no toca las demás", () => {
    const base = "Vendo ropa.\nMis clientes son mujeres.";
    expect(ponerTema(base, "Vendo ", "fundas", 1000)).toBe("Vendo fundas.\nMis clientes son mujeres.");
  });

  it("una respuesta vacía quita la línea", () => {
    expect(ponerTema("Vendo ropa.\nMis clientes son mujeres.", "Vendo ", "  ", 1000)).toBe("Mis clientes son mujeres.");
  });

  it("no pasa del máximo", () => {
    expect(ponerTema("", "Vendo ", "x".repeat(50), 20)).toHaveLength(20);
  });

  it("cuenta los temas contestados", () => {
    const t = "Vendo fundas.\nMis clientes son .\nNo inventes marcas.";
    expect(temasContestados(t, ["Vendo ", "Mis clientes son ", "No inventes ", "Los nombres siempre con "])).toBe(2);
  });
});
