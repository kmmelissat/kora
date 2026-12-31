import { describe, expect, it } from "vitest";
import { destinoEnLienzo, escalaEntera, escalaQueLlena, limitarDesplazo } from "./recorteFoto";

describe("recorte cuadrado de fotos", () => {
  it("una foto horizontal llena el cuadrado por su lado corto y cabe entera por el largo", () => {
    expect(escalaQueLlena(2000, 1000, 400)).toBeCloseTo(0.4);
    expect(escalaEntera(2000, 1000, 400)).toBeCloseTo(0.2);
  });

  it("una foto cuadrada se ve igual llena o entera", () => {
    expect(escalaQueLlena(800, 800, 400)).toBe(escalaEntera(800, 800, 400));
  });

  it("al llenar, solo se puede correr por el lado largo", () => {
    const s = escalaQueLlena(2000, 1000, 400); // 0.4 → 800 × 400 en el visor
    expect(limitarDesplazo(2000, 1000, 400, s, 999, 999)).toEqual({ x: 200, y: 0 });
    expect(limitarDesplazo(2000, 1000, 400, s, -999, -5)).toEqual({ x: -200, y: 0 });
  });

  it("entera, la foto queda centrada y no se puede correr", () => {
    const s = escalaEntera(2000, 1000, 400); // 0.2 → 400 × 200 en el visor
    expect(limitarDesplazo(2000, 1000, 400, s, 50, 50)).toEqual({ x: 0, y: 0 });
  });

  it("el destino en el lienzo conserva el encuadre del visor", () => {
    // Visor de 400 px, lienzo de 800: todo se duplica
    const d = destinoEnLienzo(2000, 1000, 400, 0.4, 100, 0, 800);
    expect(d.dw).toBeCloseTo(1600);
    expect(d.dh).toBeCloseTo(800);
    expect(d.dx).toBeCloseTo(400 + 200 - 800); // centro + corrimiento − mitad del ancho
    expect(d.dy).toBeCloseTo(0);
  });
});
