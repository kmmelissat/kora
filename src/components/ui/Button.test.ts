import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { estiloBoton, Button } from "./Button";
import { estiloBotonKora } from "./BotonesKora";

const html = (props: Record<string, unknown>, texto = "Cobrar") => renderToStaticMarkup(createElement(Button, props, texto));

describe("Button (kit de interfaz)", () => {
  it("normal mide 40 px, chico 32 y grande 48", () => {
    expect(estiloBoton("primario", "normal")).toContain("h-[40px]");
    expect(estiloBoton("primario", "chico")).toContain("h-[32px]");
    expect(estiloBoton("primario", "grande")).toContain("h-[48px]");
  });

  it("el primario sube un escalón al pasar el cursor y dos al pulsar", () => {
    const c = estiloBoton("primario");
    expect(c).toContain("hover:bg-primary-hover");
    expect(c).toContain("active:bg-primary-active");
  });

  it("el secundario usa la línea fuerte y los escalones de superficie, y cambia su propio borde al enfocarse", () => {
    const c = estiloBoton("secundario");
    expect(c).toContain("border-linea-fuerte");
    expect(c).toContain("hover:bg-superficie-2");
    expect(c).toContain("active:bg-superficie-3");
    expect(c).toContain("focus-visible:border-primary");
  });

  it("desactivado baja al 45 % y cargando bloquea el botón y muestra la ruedita", () => {
    expect(estiloBoton()).toContain("disabled:opacity-45");
    const cargando = html({ cargando: true });
    expect(cargando).toContain("disabled");
    expect(cargando).toContain('aria-busy="true"');
    expect(cargando).toContain("animate-spin");
    expect(html({})).not.toContain("animate-spin");
  });

  it("los botones de Vender y la Caja usan las mismas clases que Button", () => {
    expect(estiloBotonKora("secundario")).toBe(estiloBoton("secundario"));
    expect(estiloBotonKora("primario", true)).toContain("size-[40px]");
  });
});
