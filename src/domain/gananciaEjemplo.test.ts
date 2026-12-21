import { describe, expect, it } from "vitest";
import { BOLSO_EJEMPLO, MARGEN_BOLSO_EJEMPLO, GANANCIA_EJEMPLO, MES_EJEMPLO, PEDIDO_EJEMPLO, RANKING_EJEMPLO, SEMANAS_EJEMPLO, gananciaEnElConteo } from "./gananciaEjemplo";

describe("ganancia de ejemplo de la landing", () => {
  it("ventas $144 menos costos y gastos $57 dan $87", () => {
    expect(GANANCIA_EJEMPLO.ventas).toBe(14_400);
    expect(GANANCIA_EJEMPLO.costosYGastos).toBe(5_700);
    expect(GANANCIA_EJEMPLO.ganancia).toBe(8_700);
  });

  it("los costos y los gastos suman lo que se resta de las ventas", () => {
    expect(GANANCIA_EJEMPLO.costos + GANANCIA_EJEMPLO.gastos).toBe(GANANCIA_EJEMPLO.costosYGastos);
  });

  it("el conteo empieza en cero, termina en el total y no se pasa", () => {
    const { ganancia } = GANANCIA_EJEMPLO;
    expect(gananciaEnElConteo(ganancia, 0)).toBe(0);
    expect(gananciaEnElConteo(ganancia, 0.5)).toBe(4_350);
    expect(gananciaEnElConteo(ganancia, 1)).toBe(ganancia);
    expect(gananciaEnElConteo(ganancia, 1.4)).toBe(ganancia);
    expect(gananciaEnElConteo(ganancia, -1)).toBe(0);
  });
});

describe("el pedido, el bolso y el mes de ejemplo de la portada", () => {
  it("los dos abonos saldan el total del pedido ($20 + $21 = $41)", () => {
    expect(PEDIDO_EJEMPLO.total).toBe(4_100);
    expect(PEDIDO_EJEMPLO.abono1 + PEDIDO_EJEMPLO.abono2).toBe(PEDIDO_EJEMPLO.total);
  });

  it("el bolso: $38 menos $22, $3 y $1 deja $12", () => {
    expect(BOLSO_EJEMPLO.ganancia).toBe(1_200);
    expect(BOLSO_EJEMPLO.costo + BOLSO_EJEMPLO.envio + BOLSO_EJEMPLO.empaque + BOLSO_EJEMPLO.ganancia).toBe(BOLSO_EJEMPLO.precio);
  });

  it("el margen del bolso es 32 %", () => {
    expect(MARGEN_BOLSO_EJEMPLO).toBe(32);
  });

  it("el ranking suma la ganancia del mes ($412) y viene de mayor a menor", () => {
    expect(MES_EJEMPLO.ganancia).toBe(41_200);
    expect(MES_EJEMPLO.ventas - MES_EJEMPLO.costosYGastos).toBe(MES_EJEMPLO.ganancia);
    expect(SEMANAS_EJEMPLO.reduce((suma, v) => suma + v, 0)).toBe(MES_EJEMPLO.ventas);
    const montos = RANKING_EJEMPLO.map((p) => p.ganancia);
    expect(montos).toEqual([...montos].sort((a, b) => b - a));
  });
});
