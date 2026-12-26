import { describe, expect, it } from "vitest";
import { costoPromedio, costoUnitario, desgloseDeFilas, repartirCostoTotal, costosPorUnidad, repartirCostosDeLote, gananciaDeLote, leerCantidad, costoDeMaterial, costoDeReceta, costoDeOpcion } from "./costos";

describe("desgloseDeFilas", () => {
  it("sin filas no hay desglose", () => {
    expect(desgloseDeFilas([], 5)).toBeUndefined();
  });

  it("suma los rubros del mismo tipo", () => {
    const d = desgloseDeFilas(
      [
        { tipo: "compra", monto: 100, porUnidad: true },
        { tipo: "compra", monto: 50, porUnidad: true },
      ],
      3,
    );
    expect(d).toEqual({ compra: 150 });
  });

  it("un costo total se divide entre la cantidad", () => {
    const d = desgloseDeFilas([{ tipo: "envio", monto: 500, porUnidad: false }], 5);
    expect(costoUnitario(d)).toBe(100);
  });
});

describe("costoPromedio al reponer", () => {
  it("pondera por unidades: 4 a $1 y 6 a $2 dan $1.60", () => {
    expect(costoPromedio(4, 100, 6, 200)).toBe(160);
  });

  it("sin existencia previa queda el costo nuevo", () => {
    expect(costoPromedio(0, 100, 10, 250)).toBe(250);
  });

  it("sin unidades devuelve 0", () => {
    expect(costoPromedio(0, 100, 0, 200)).toBe(0);
  });

  it("redondea al centavo", () => {
    expect(costoPromedio(1, 100, 2, 100)).toBe(100);
    expect(costoPromedio(1, 100, 1, 101)).toBe(101);
  });
});

describe("costoUnitario", () => {
  it("suma compra, envío, importación y otros", () => {
    expect(costoUnitario({ compra: 1000, envio: 150, importacion: 200, otro: 50 })).toBe(1400);
  });

  it("devuelve null si no hay ningún costo registrado", () => {
    expect(costoUnitario(undefined)).toBeNull();
    expect(costoUnitario({})).toBeNull();
  });

  it("un costo de 0 explícito cuenta como registrado", () => {
    expect(costoUnitario({ compra: 0 })).toBe(0);
  });
});

describe("repartirCostoTotal", () => {
  it("reparte en partes iguales cuando divide exacto", () => {
    expect(repartirCostoTotal(6000, 10)).toEqual(Array(10).fill(600));
  });

  it("los centavos que sobran van a las primeras piezas y la suma da el total", () => {
    const partes = repartirCostoTotal(1000, 3);
    expect(partes).toEqual([334, 333, 333]);
    expect(partes.reduce((a, b) => a + b, 0)).toBe(1000);
  });

  it("siempre suma el total", () => {
    for (const [total, n] of [[1, 3], [9999, 7], [0, 4], [12345, 10]] as const) {
      expect(repartirCostoTotal(total, n).reduce((a, b) => a + b, 0)).toBe(total);
    }
  });

  it("una sola pieza se queda con todo", () => {
    expect(repartirCostoTotal(2500, 1)).toEqual([2500]);
  });

  it("datos imposibles no reparten nada", () => {
    expect(repartirCostoTotal(1000, 0)).toEqual([]);
    expect(repartirCostoTotal(-5, 3)).toEqual([]);
    expect(repartirCostoTotal(1000, 2.5)).toEqual([]);
  });
});

describe("mano de obra", () => {
  it("entra en el desglose y en el costo unitario", () => {
    const d = desgloseDeFilas(
      [
        { tipo: "compra", monto: 300, porUnidad: true },
        { tipo: "mano_obra", monto: 200, porUnidad: true },
        { tipo: "otro", monto: 50, porUnidad: true },
      ],
      1,
    );
    expect(d?.mano_obra).toBe(200);
    expect(costoUnitario(d)).toBe(550);
  });
});

describe("costosPorUnidad", () => {
  it("por unidad deja los montos como están", () => {
    expect(costosPorUnidad({ modo: "unidad", montos: { compra: 2000, envio: 150 } })).toEqual({ compra: 2000, envio: 150 });
  });

  it("un total se divide entre las unidades", () => {
    const d = costosPorUnidad({ modo: "total", unidades: 4, montos: { compra: 8000, envio: 600 } });
    expect(d).toEqual({ compra: 2000, envio: 150 });
    expect(costoUnitario(d)).toBe(2150);
  });

  it("un total que no divide exacto se redondea al centavo", () => {
    expect(costosPorUnidad({ modo: "total", unidades: 3, montos: { compra: 1000 } })).toEqual({ compra: 333 });
  });

  it("una sola unidad deja el total tal cual", () => {
    expect(costosPorUnidad({ modo: "total", unidades: 1, montos: { compra: 1250 } })).toEqual({ compra: 1250 });
  });

  it("una tanda suma los ingredientes y reparte entre lo que rinde", () => {
    const d = costosPorUnidad({ modo: "tanda", rinde: 6, materiales: [120, 180, 350], tiempo: 600 });
    expect(d).toEqual({ compra: 108, mano_obra: 100 });
  });

  it("una tanda sin ingredientes no inventa costo de materiales", () => {
    expect(costosPorUnidad({ modo: "tanda", rinde: 6, materiales: [], otros: 300 })).toEqual({ otro: 50 });
  });

  it("rinde 0 o roto cuenta como 1, nunca divide entre cero", () => {
    expect(costosPorUnidad({ modo: "tanda", rinde: 0, materiales: [500] })).toEqual({ compra: 500 });
  });
});

describe("repartirCostosDeLote", () => {
  const piezas = [
    { cantidad: 2, precio: 4500 },
    { cantidad: 8, precio: 1500 },
  ];

  it("por unidades: cada unidad carga lo mismo, incluido el envío", () => {
    const r = repartirCostosDeLote({ montos: { compra: 10000, envio: 1000 }, segun: "unidades", piezas });
    // 10 unidades: $10.00 de compra y $1.00 de envío → $1.10 por unidad
    expect(r.porUnidad[0]).toEqual({ compra: 1000, envio: 100 });
    expect(r.porUnidad[1]).toEqual({ compra: 1000, envio: 100 });
    expect(r.compartido).toEqual([2200, 8800]);
  });

  it("por valor: lo caro carga más", () => {
    const r = repartirCostosDeLote({ montos: { compra: 12000 }, segun: "valor", piezas });
    // valores 9000 y 12000: a la primera le toca 3/7 del total
    expect(r.compartido[0] + r.compartido[1]).toBe(12000);
    expect(r.compartido[0]).toBe(5143);
    expect(r.porUnidad[0].compra).toBe(Math.round(5143 / 2));
  });

  it("cada pieza con su costo: lo propio va directo y el envío se reparte", () => {
    const r = repartirCostosDeLote({ montos: { envio: 1000 }, segun: "unidades", piezas, propios: [500, null] });
    // 10 unidades: $1.00 de envío → $0.10 por unidad; la primera suma su costo propio de $5.00 por unidad
    expect(r.porUnidad[0]).toEqual({ envio: 100, compra: 500 });
    expect(r.porUnidad[1]).toEqual({ envio: 100 });
    expect(r.compartido).toEqual([200 + 1000, 800]);
  });

  it("nunca pierde un centavo: lo repartido suma el total", () => {
    const r = repartirCostosDeLote({ montos: { compra: 1000, otro: 333 }, segun: "unidades", piezas: [{ cantidad: 1, precio: 1 }, { cantidad: 1, precio: 1 }, { cantidad: 1, precio: 1 }] });
    expect(r.compartido.reduce((a, b) => a + b, 0)).toBe(1333);
  });

  it("sin montos no hay costo", () => {
    const r = repartirCostosDeLote({ montos: {}, segun: "unidades", piezas });
    expect(r.porUnidad).toEqual([{}, {}]);
    expect(r.compartido).toEqual([0, 0]);
  });

  it("por valor con precios en cero reparte parejo", () => {
    const r = repartirCostosDeLote({ montos: { compra: 1000 }, segun: "valor", piezas: [{ cantidad: 1, precio: 0 }, { cantidad: 1, precio: 0 }] });
    expect(r.compartido).toEqual([500, 500]);
  });
});

describe("gananciaDeLote", () => {
  it("es lo que cobrarías por todo menos lo que costó la compra", () => {
    const piezas = [
      { cantidad: 2, precio: 4500 },
      { cantidad: 8, precio: 1500 },
    ];
    const { compartido } = repartirCostosDeLote({ montos: { compra: 10000, envio: 1000 }, segun: "unidades", piezas });
    expect(gananciaDeLote(piezas, compartido)).toBe(21000 - 11000);
  });
});

describe("leerCantidad", () => {
  it("entiende enteros, decimales con punto o coma y fracciones", () => {
    expect(leerCantidad("2")).toBe(2);
    expect(leerCantidad("0,5")).toBe(0.5);
    expect(leerCantidad(".25")).toBe(0.25);
    expect(leerCantidad("1/4")).toBe(0.25);
  });

  it("rechaza cero, negativos, texto y fracciones rotas", () => {
    for (const malo of ["", "0", "-1", "abc", "1/0", "1/", "1.2.3"]) expect(leerCantidad(malo)).toBeNull();
  });
});

describe("costos de una receta", () => {
  it("un material cuesta su precio por la cantidad usada, al centavo", () => {
    expect(costoDeMaterial(500, 0.25)).toBe(125);
    expect(costoDeMaterial(333, 0.5)).toBe(167);
    expect(costoDeMaterial(500, 0)).toBe(0);
  });

  it("la receta suma sus materiales y los reparte entre lo que rinde", () => {
    // Harina: $5 la bolsa, 1/4 de bolsa; huevos: $0.20 cada uno, 6 → $1.25 + $1.20 = $2.45 entre 12
    expect(costoDeReceta([{ precio: 500, cantidad: 0.25 }, { precio: 20, cantidad: 6 }], 12)).toBe(20);
    expect(costoDeReceta([{ precio: 500, cantidad: 1 }], 0)).toBe(500);
    expect(costoDeReceta([], 6)).toBe(0);
  });
});

describe("costoDeOpcion", () => {
  it("suma a la base lo que lleva de más la opción, entre lo que rinde", () => {
    // base 630; las fresas cuestan 600 × 0.3 = 180 por tanda de 2 → 90 más
    expect(costoDeOpcion(630, [{ precio: 600, cantidad: 0.3 }], 2)).toBe(720);
  });

  it("una opción sin extras cuesta lo de la base", () => {
    expect(costoDeOpcion(630, [], 2)).toBe(630);
  });
});
