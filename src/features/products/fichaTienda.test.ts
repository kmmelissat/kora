import { describe, expect, it } from "vitest";
import { FICHA_TIENDA_INICIAL, MAX_SEO_TITULO, leerFichaTienda, recortarEnPalabra, tieneFichaTienda, tituloDeGoogle, valoresDeFichaTienda, vistaEnGoogle } from "./fichaTienda";

describe("leerFichaTienda", () => {
  it("sin campos, el producto se muestra y no tiene texto propio para Google", () => {
    expect(leerFichaTienda({})).toEqual(FICHA_TIENDA_INICIAL);
  });
  it("solo el 0 lo oculta", () => {
    expect(leerFichaTienda({ visible_en_tienda: "0" }).visible).toBe(false);
    expect(leerFichaTienda({ visible_en_tienda: "1" }).visible).toBe(true);
  });
  it("recorta espacios y largos", () => {
    const f = leerFichaTienda({ seo_titulo: "  Tenis   blancos  ", seo_descripcion: "x".repeat(300) });
    expect(f.seoTitulo).toBe("Tenis blancos");
    expect(f.seoDescripcion).toHaveLength(160);
  });
  it("un texto vacío es null", () => {
    expect(leerFichaTienda({ seo_titulo: "   " }).seoTitulo).toBeNull();
  });
});

describe("tieneFichaTienda", () => {
  it("lo de siempre no cuenta", () => expect(tieneFichaTienda(FICHA_TIENDA_INICIAL)).toBe(false));
  it("oculto o con texto propio sí", () => {
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, visible: false })).toBe(true);
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, seoTitulo: "Hola" })).toBe(true);
  });
});

describe("valoresDeFichaTienda y vistaEnGoogle", () => {
  it("ida y vuelta", () => {
    const f = { visible: false, seoTitulo: "T", seoDescripcion: "D" };
    expect(leerFichaTienda(valoresDeFichaTienda(f))).toEqual(f);
  });
  it("usa lo propio y, si no hay, lo de siempre", () => {
    const base = { titulo: "Nombre · Tienda", descripcion: "Descripción" };
    expect(vistaEnGoogle(FICHA_TIENDA_INICIAL, base)).toEqual(base);
    expect(vistaEnGoogle({ ...FICHA_TIENDA_INICIAL, seoTitulo: "Mío" }, base)).toEqual({ titulo: "Mío", descripcion: "Descripción" });
  });
});

describe("lo que propone Kori para Google", () => {
  it("recorta en una palabra completa, sin signos sueltos", () => {
    expect(recortarEnPalabra("Café molido de Apaneca, tostado medio para filtro", 30)).toBe("Café molido de Apaneca");
    expect(recortarEnPalabra("Café molido de Apaneca, tostado medio para filtro", 31)).toBe("Café molido de Apaneca, tostado");
    expect(recortarEnPalabra("Café molido", 30)).toBe("Café molido");
    expect(recortarEnPalabra("Supercalifragilisticoespialidosoextraordinario", 10)).toBe("Supercalif");
  });

  it("agrega la tienda al título si cabe; si no, solo el título", () => {
    expect(tituloDeGoogle("Café molido de Apaneca", "Café de la Abuela")).toBe("Café molido de Apaneca · Café de la Abuela");
    const largo = "Funda de silicona para iPhone con soporte magnético y cordón";
    const r = tituloDeGoogle(largo, "Velvet iPhone Cases por Melissa y compañía") ?? "";
    expect(r.length).toBeLessThanOrEqual(MAX_SEO_TITULO);
    expect(r.startsWith("Funda de silicona")).toBe(true);
    expect(tituloDeGoogle("taza de cerámica con flores", "Tienda")).toBe("Taza de cerámica con flores · Tienda");
    expect(tituloDeGoogle("   ", "Tienda")).toBeNull();
    expect(tituloDeGoogle(null, "Tienda")).toBeNull();
  });
});
