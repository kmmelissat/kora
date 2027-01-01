import { describe, expect, it } from "vitest";
import { FICHA_TIENDA_INICIAL, MAX_ETIQUETAS, MAX_SEO_TITULO, aFechaLocal, fechaDeElSalvador, leerEtiquetas, leerFichaTienda, recortarEnPalabra, tieneFichaTienda, tituloDeGoogle, valoresDeFichaTienda, vistaEnGoogle } from "./fichaTienda";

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

describe("caja, destacado, programar, etiquetas y proveedor", () => {
  const ahora = new Date("2026-01-10T12:00:00Z");

  it("sin campos, aparece en la caja y no es destacado", () => {
    const f = leerFichaTienda({}, ahora);
    expect(f.venderEnCaja).toBe(true);
    expect(f.destacado).toBe(false);
  });

  it("la caja se apaga con 0 y el destacado se enciende con 1", () => {
    const f = leerFichaTienda({ vender_en_caja: "0", destacado_en_tienda: "1" }, ahora);
    expect(f.venderEnCaja).toBe(false);
    expect(f.destacado).toBe(true);
  });

  it("programar usa la hora de El Salvador (UTC−6)", () => {
    const f = leerFichaTienda({ publicar: "programar", publicar_en: "2026-01-15T09:30" }, ahora);
    expect(f.publicarEn).toBe("2026-01-15T15:30:00.000Z");
    expect(aFechaLocal(f.publicarEn)).toBe("2026-01-15T09:30");
  });

  it("una fecha pasada, o sin elegir «Programar», o con el producto oculto, no programa nada", () => {
    expect(leerFichaTienda({ publicar: "programar", publicar_en: "2026-01-01T09:30" }, ahora).publicarEn).toBeNull();
    expect(leerFichaTienda({ publicar: "ahora", publicar_en: "2026-01-15T09:30" }, ahora).publicarEn).toBeNull();
    expect(leerFichaTienda({ visible_en_tienda: "0", publicar: "programar", publicar_en: "2026-01-15T09:30" }, ahora).publicarEn).toBeNull();
    expect(fechaDeElSalvador("mañana")).toBeNull();
  });

  it("las etiquetas se limpian, no se repiten y tienen máximo", () => {
    expect(leerEtiquetas(" Verano, verano ,,Regalo ,  ")).toEqual(["Verano", "Regalo"]);
    expect(leerEtiquetas("a".repeat(40))[0]).toHaveLength(24);
    expect(leerEtiquetas(Array.from({ length: 20 }, (_, i) => `e${i}`).join(","))).toHaveLength(MAX_ETIQUETAS);
  });

  it("el proveedor se recorta y vacío es null", () => {
    expect(leerFichaTienda({ proveedor: "  Importadora   Luna " }, ahora).proveedor).toBe("Importadora Luna");
    expect(leerFichaTienda({ proveedor: " " }, ahora).proveedor).toBeNull();
  });

  it("ida y vuelta con todo", () => {
    const f = { ...FICHA_TIENDA_INICIAL, venderEnCaja: false, destacado: true, publicarEn: "2026-01-15T15:30:00.000Z", etiquetas: ["Verano", "Regalo"], proveedor: "Luna" };
    expect(leerFichaTienda(valoresDeFichaTienda(f), ahora)).toEqual(f);
  });
});

describe("tieneFichaTienda", () => {
  it("lo de siempre no cuenta", () => expect(tieneFichaTienda(FICHA_TIENDA_INICIAL)).toBe(false));
  it("oculto o con texto propio sí", () => {
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, visible: false })).toBe(true);
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, seoTitulo: "Hola" })).toBe(true);
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, destacado: true })).toBe(true);
    expect(tieneFichaTienda({ ...FICHA_TIENDA_INICIAL, etiquetas: ["a"] })).toBe(true);
  });
});

describe("valoresDeFichaTienda y vistaEnGoogle", () => {
  it("ida y vuelta", () => {
    const f = { ...FICHA_TIENDA_INICIAL, visible: false, seoTitulo: "T", seoDescripcion: "D" };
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
