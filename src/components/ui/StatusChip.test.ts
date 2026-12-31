import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { colorDeEstado, StatusChip } from "./StatusChip";

describe("StatusChip", () => {
  it("en el panel es una píldora sin ícono, con la paleta viva del kit", () => {
    const html = renderToStaticMarkup(createElement(StatusChip, { estado: "pagado" }));
    expect(html).toContain("bg-estado-ok-fondo");
    expect(html).toContain("text-estado-ok-texto");
    expect(html).not.toContain("<svg");
  });

  it("cada estado cae en un tono: aviso, ok, error, acción o neutro", () => {
    const tono = (e: Parameters<typeof StatusChip>[0]["estado"]) => renderToStaticMarkup(createElement(StatusChip, { estado: e }));
    expect(tono("pendiente")).toContain("bg-estado-aviso-fondo");
    expect(tono("poco_stock")).toContain("bg-estado-aviso-fondo");
    expect(tono("cancelado")).toContain("bg-estado-error-fondo");
    expect(tono("enviado")).toContain("bg-estado-accion-fondo");
    expect(tono("vendido")).toContain("bg-estado-neutro-fondo");
  });

  it("la vitrina pública conserva su ícono y sus colores", () => {
    const html = renderToStaticMarkup(createElement(StatusChip, { estado: "pagado", publico: true }));
    expect(html).toContain("<svg");
    expect(html).not.toContain("bg-estado-");
  });

  it("la banda usa el color fuerte del mismo tono", () => {
    expect(colorDeEstado("cancelado")).toBe("bg-estado-error-texto");
  });
});
