import { describe, expect, it } from "vitest";
import { consejosDeGanancia } from "./consejosDeGanancia";

describe("consejosDeGanancia", () => {
  it("sin precio o sin costo no aconseja nada", () => {
    expect(consejosDeGanancia({ precio: null, costo: 500, unidades: 10 })).toEqual([]);
    expect(consejosDeGanancia({ precio: 1200, costo: null, unidades: 10 })).toEqual([]);
  });

  it("con buen margen dice en qué venta recupera lo que pagó", () => {
    // $12 de precio, $5 de costo, 10 unidades: pagó $50 y cada venta trae $12, así que a la 5.ª ya los recuperó
    expect(consejosDeGanancia({ precio: 1200, costo: 500, unidades: 10 })).toEqual([{ tipo: "recuperas", ventas: 5, unidades: 10 }]);
  });

  it("con una sola unidad no habla de recuperar", () => {
    expect(consejosDeGanancia({ precio: 1200, costo: 500, unidades: 1 })).toEqual([]);
  });

  it("si pierde dinero propone el precio con margen sano y no habla de recuperar", () => {
    const r = consejosDeGanancia({ precio: 400, costo: 500, unidades: 10 });
    expect(r).toHaveLength(1);
    // $5 de costo con 30 % de margen pide $7.14, que se redondea hacia arriba a $7.50 y deja $2.50
    expect(r[0]).toMatchObject({ tipo: "precio", sugerido: 750, ganancia: 250 });
  });

  it("con poco margen propone el precio y deja la buena noticia al final", () => {
    // $10 con costo $9: 10 % de margen, por debajo de lo sano
    const r = consejosDeGanancia({ precio: 1000, costo: 900, unidades: 4 });
    expect(r.map((c) => c.tipo)).toEqual(["precio", "recuperas"]);
  });

  it("los gastos sin anotar van primero y se respeta el máximo de consejos", () => {
    const r = consejosDeGanancia({ precio: 1000, costo: 900, unidades: 4, gastosSinAnotar: ["envio", "importacion"] });
    expect(r[0]).toEqual({ tipo: "faltan", rubros: ["envio", "importacion"] });
    // Hay tres cosas que decir, pero solo caben dos: se queda lo que más duele
    expect(r.map((c) => c.tipo)).toEqual(["faltan", "precio"]);
  });

  it("no propone un precio que no sube el actual", () => {
    // Margen sano: ni precio sugerido ni aviso de poco margen
    expect(consejosDeGanancia({ precio: 2000, costo: 500, unidades: 2 }).some((c) => c.tipo === "precio")).toBe(false);
  });
});
