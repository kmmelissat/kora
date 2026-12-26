import { describe, expect, it } from "vitest";
import { cantidadParaMostrar, existenciaDeMaterial, valorDeMaterial } from "./existenciasMateriales";

describe("existenciaDeMaterial", () => {
  it("resta lo gastado al hacer los productos: unidades × lo que lleva ÷ lo que rinde", () => {
    // 5 kg comprados; 12 pasteles de una receta que rinde 2 y lleva 0.5 kg → 3 kg gastados
    expect(existenciaDeMaterial(5, [{ unidades: 12, cantidad: 0.5, rinde: 2 }])).toBe(2);
  });

  it("suma el gasto de todos los productos que lo usan", () => {
    expect(existenciaDeMaterial(10, [{ unidades: 4, cantidad: 1, rinde: 2 }, { unidades: 3, cantidad: 2, rinde: 1 }])).toBe(2);
  });

  it("sin consumos queda lo comprado", () => {
    expect(existenciaDeMaterial(2.5, [])).toBe(2.5);
  });

  it("puede quedar en negativo si se hizo más de lo comprado", () => {
    expect(existenciaDeMaterial(1, [{ unidades: 10, cantidad: 1, rinde: 5 }])).toBe(-1);
  });
});

describe("valorDeMaterial", () => {
  it("es lo que queda por su precio", () => expect(valorDeMaterial(120, 2.5)).toBe(300));
  it("lo que se acabó no vale ni resta", () => expect(valorDeMaterial(120, -3)).toBe(0));
});

describe("cantidadParaMostrar", () => {
  it("deja dos decimales a lo más", () => expect(cantidadParaMostrar(2.5000001)).toBe(2.5));
  it("redondea a centésimas", () => expect(cantidadParaMostrar(0.3333)).toBe(0.33));
});
