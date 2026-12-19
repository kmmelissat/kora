import { describe, expect, it } from "vitest";
import { GANANCIA_EJEMPLO } from "@/domain";
import { textos } from "@/lib/textos";

const { productos, pedidos, chat } = textos.landing.ejemplos;

describe("datos de ejemplo de la landing", () => {
  it("los 6 pedidos suman las ventas de ejemplo ($144)", () => {
    expect(pedidos).toHaveLength(6);
    expect(pedidos.reduce((suma, p) => suma + p.precio, 0)).toBe(GANANCIA_EJEMPLO.ventas);
  });

  it("hay un producto por forma de la cuadrícula y cada pedido sale de uno de ellos con su mismo precio", () => {
    expect(productos).toHaveLength(12);
    for (const p of pedidos) {
      const producto = productos.find((x) => x.nombre === p.producto);
      expect(producto, p.producto).toBeDefined();
      expect(producto?.precio).toBe(p.precio);
    }
  });

  it("el chat de ejemplo alterna entre cliente y vendedora", () => {
    expect(chat.length).toBeGreaterThanOrEqual(6);
    expect(new Set(chat.map((m) => m.lado))).toEqual(new Set(["cliente", "yo"]));
  });
});
