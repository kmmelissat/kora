import { describe, expect, it } from "vitest";
import { formatearDiaYHora, formatearDolaresSueltos, formatearFecha, formatearPromedio } from "./formato";

describe("formatearFecha", () => {
  it("usa el día de El Salvador aunque en UTC ya sea mañana", () => {
    // 30 oct 01:30 UTC = 29 oct 7:30 p. m. en El Salvador
    expect(formatearFecha(new Date("2026-10-30T01:30:00Z"))).toBe("29 oct");
  });

  it("va con la hora en el mismo formato", () => {
    expect(formatearDiaYHora(new Date("2026-10-30T01:30:00Z"))).toBe("29 oct, 7:30 p. m.");
  });
});

describe("formatearDolaresSueltos", () => {
  it("pone el signo y los miles", () => {
    expect(formatearDolaresSueltos(1250)).toBe("$1,250");
    expect(formatearDolaresSueltos(4.99, 2)).toBe("$4.99");
    expect(formatearDolaresSueltos(-30)).toBe("-$30");
  });
});

describe("formatearPromedio", () => {
  it("deja un decimal", () => {
    expect(formatearPromedio(4.666)).toBe("4.7");
    expect(formatearPromedio(5)).toBe("5.0");
  });
});
