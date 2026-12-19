import { describe, expect, it } from "vitest";
import { GANANCIA_EJEMPLO, gananciaEnElConteo } from "./gananciaEjemplo";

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
