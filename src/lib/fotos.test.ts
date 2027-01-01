import { describe, expect, it } from "vitest";
import { esArchivoDeFoto, esRutaFoto, urlDeImagenSoltada } from "./fotos";

const NEGOCIO = "3f2a1c9e-0b1d-4f6e-9a77-1c2d3e4f5a6b";
const OTRO = "aaaaaaaa-0b1d-4f6e-9a77-1c2d3e4f5a6b";

describe("esRutaFoto", () => {
  it("acepta una foto del propio negocio", () => {
    expect(esRutaFoto(`${NEGOCIO}/abc-123.webp`, NEGOCIO)).toBe(true);
  });

  it("rechaza fotos de otro negocio", () => {
    expect(esRutaFoto(`${OTRO}/abc.webp`, NEGOCIO)).toBe(false);
  });

  it("rechaza rutas raras", () => {
    for (const mala of [`${NEGOCIO}/../x.webp`, `${NEGOCIO}/a/b.webp`, `${NEGOCIO}/x.exe`, 5, null]) {
      expect(esRutaFoto(mala, NEGOCIO)).toBe(false);
    }
  });
});

describe("esArchivoDeFoto", () => {
  it("acepta lo que el navegador dice que es una imagen", () => {
    expect(esArchivoDeFoto({ type: "image/jpeg", name: "x.jpg" })).toBe(true);
    expect(esArchivoDeFoto({ type: "image/heic", name: "x.heic" })).toBe(true);
  });

  it("si el tipo viene vacío, mira la extensión (un .heic del iPhone o un .webp)", () => {
    expect(esArchivoDeFoto({ type: "", name: "IMG_1234.HEIC" })).toBe(true);
    expect(esArchivoDeFoto({ type: "", name: "foto.webp" })).toBe(true);
  });

  it("rechaza lo que no es una foto", () => {
    expect(esArchivoDeFoto({ type: "application/pdf", name: "x.pdf" })).toBe(false);
    expect(esArchivoDeFoto({ type: "", name: "lista.xlsx" })).toBe(false);
    expect(esArchivoDeFoto({ type: "video/mp4", name: "x.jpg" })).toBe(false);
  });
});

describe("urlDeImagenSoltada", () => {
  it("toma el enlace que manda el navegador al arrastrar una imagen de una página", () => {
    expect(urlDeImagenSoltada({ uri: "https://sitio.com/a/foto.jpg\r\n", html: "" })).toBe("https://sitio.com/a/foto.jpg");
  });
  it("ignora los comentarios de la lista de enlaces", () => {
    expect(urlDeImagenSoltada({ uri: "# una nota\nhttps://sitio.com/x.png", html: "" })).toBe("https://sitio.com/x.png");
  });
  it("si no hay enlace, busca la imagen en el HTML", () => {
    expect(urlDeImagenSoltada({ uri: "", html: '<meta charset="utf-8"><img src="https://sitio.com/b.webp" alt="">' })).toBe("https://sitio.com/b.webp");
  });
  it("sin enlace ni imagen, no hay nada", () => {
    expect(urlDeImagenSoltada({ uri: "", html: "<p>texto</p>" })).toBeNull();
  });
});
