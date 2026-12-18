import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { puedeCancelarse, siguienteEstado } from "./pedido";
import { diagramaDePedido, ESTADOS_PEDIDO, puedePasar, TRANSICIONES_PEDIDO } from "./transicionesPedido";

const DIAGRAMA = "docs/diagramas/estados-del-pedido.md";
const documento = () =>
  [
    "# Estados del pedido",
    "",
    "Generado por `src/domain/transicionesPedido.test.ts`. No se edita a mano: si cambia la regla, corré `pnpm diagramas`.",
    "",
    "```mermaid",
    diagramaDePedido(),
    "```",
    "",
  ].join("\n");

describe("transiciones del pedido", () => {
  it("el siguiente paso de cada estado es una transición permitida", () => {
    for (const e of ESTADOS_PEDIDO) {
      const s = siguienteEstado(e);
      if (s) expect(puedePasar(e, s), `${e} → ${s}`).toBe(true);
    }
  });

  it("se puede cancelar justo desde los estados que dice puedeCancelarse", () => {
    for (const e of ESTADOS_PEDIDO) expect(puedePasar(e, "cancelado"), e).toBe(puedeCancelarse(e));
  });

  it("coincide con lo que permite cambiar_estado_pedido en la base", () => {
    const sql = readFileSync("docs/esquema_actual.sql", "utf8");
    const inicio = sql.indexOf("-- función cambiar_estado_pedido");
    const cuerpo = sql.slice(inicio, sql.indexOf("-- función", inicio + 10));
    const permitidos = cuerpo.slice(cuerpo.indexOf("else (v_pedido.estado, p_estado) in ("), cuerpo.indexOf("end;"));
    const pares = [...permitidos.matchAll(/\('(\w+)', '(\w+)'\)/g)].map((m) => `${m[1]}→${m[2]}`);
    expect(pares.length).toBeGreaterThan(0);
    if (/v_pedido\.estado = 'pendiente' and p_estado = 'preparando'/.test(cuerpo)) pares.push("pendiente→preparando");
    const delDominio = TRANSICIONES_PEDIDO.filter((t) => t.hacia !== "cancelado" && !(t.desde === "pendiente" && t.hacia === "pagado")).map(
      (t) => `${t.desde}→${t.hacia}`,
    );
    expect(delDominio.sort()).toEqual(pares.sort());
  });

  it("el diagrama guardado está al día", () => {
    if (process.env.ACTUALIZAR_DIAGRAMAS) {
      mkdirSync("docs/diagramas", { recursive: true });
      writeFileSync(DIAGRAMA, documento());
    }
    expect(existsSync(DIAGRAMA), "Falta el diagrama: corré pnpm diagramas").toBe(true);
    expect(readFileSync(DIAGRAMA, "utf8"), "El diagrama quedó viejo: corré pnpm diagramas y revisalo").toBe(documento());
  });
});
