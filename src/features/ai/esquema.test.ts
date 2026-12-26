import { describe, expect, it } from "vitest";
import { z } from "zod";
import { SalidaComprobante, SalidaEntender, SalidaFoto } from "./esquema";

// La IA solo lee lo que dijo o mostró la persona; los totales, saldos, ganancias y porcentajes los calcula src/domain.
// Esta prueba cuida esa frontera en el diseño: si alguien le agrega a la IA un campo calculado, falla aquí.
const LO_QUE_LA_PERSONA_DICE = new Set(["precio", "costo", "monto", "cantidad", "pedido"]);

type Nodo = { type?: string | string[]; properties?: Record<string, Nodo>; items?: Nodo; anyOf?: Nodo[] };

function camposNumericos(nodo: Nodo, nombre = ""): string[] {
  const tipos = [nodo.type ?? []].flat();
  const propios = tipos.includes("number") || tipos.includes("integer") ? [nombre] : [];
  const hijos = [
    ...Object.entries(nodo.properties ?? {}).flatMap(([k, v]) => camposNumericos(v, k)),
    ...(nodo.items ? camposNumericos(nodo.items, nombre) : []),
    ...(nodo.anyOf ?? []).flatMap((v) => camposNumericos(v, nombre)),
  ];
  return [...propios, ...hijos];
}

describe("la IA no calcula", () => {
  it.each([
    ["entender el mensaje", SalidaEntender],
    ["leer la foto", SalidaFoto],
    ["leer el comprobante", SalidaComprobante],
  ])("al %s solo devuelve números que dijo la persona", (_, esquema) => {
    const numeros = camposNumericos(z.toJSONSchema(esquema) as Nodo);
    expect(numeros.length).toBeGreaterThan(0);
    for (const campo of numeros)
      expect(
        LO_QUE_LA_PERSONA_DICE.has(campo),
        `"${campo}" parece un número calculado. La IA solo lee; el cálculo va en src/domain.`,
      ).toBe(true);
  });
});
