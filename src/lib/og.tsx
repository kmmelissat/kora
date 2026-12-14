import "server-only";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import sharp from "sharp";
import { urlFoto } from "./fotos";

// Lo que comparten las imágenes de vista previa (las que se ven al pegar un enlace en WhatsApp o Instagram):
// tamaño, colores de la marca, fuentes, el isotipo y las fotos ya listas para dibujar.

export const TAMANO_OG = { width: 1200, height: 630 };

/**
 * Dibuja la imagen y la entrega en JPEG: con fotos, el PNG pasa de 600 KB y WhatsApp deja de mostrar la
 * vista previa pasados unos 300 KB.
 */
export async function imagenOg(contenido: ReactElement): Promise<Response> {
  const png = await new ImageResponse(contenido, { ...TAMANO_OG, fonts: await fuentesOg() }).arrayBuffer();
  const jpg = await sharp(Buffer.from(png)).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=3600" },
  });
}

export const COLOR = {
  tealOscuro: "#0e1f2b",
  teal: "#0b6b62",
  crema: "#f9fafa",
  limon: "#c8f169",
  rosa: "#f194b4",
  rosaPalido: "#fdeaf1",
  celeste: "#5cc8ff",
  mango: "#19b5a5",
  blanco: "#ffffff",
  texto2: "#3f505c",
};

const fuente = (archivo: string) => readFile(join(process.cwd(), "assets/fuentes", archivo));

let fuentes: ReturnType<typeof cargarFuentes> | null = null;
async function cargarFuentes() {
  const [jakarta500, jakarta700, fredoka] = await Promise.all([fuente("jakarta-500.ttf"), fuente("jakarta-700.ttf"), fuente("fredoka-600.ttf")]);
  return [
    { name: "Jakarta", data: jakarta500, weight: 500 as const, style: "normal" as const },
    { name: "Jakarta", data: jakarta700, weight: 700 as const, style: "normal" as const },
    { name: "Fredoka", data: fredoka, weight: 600 as const, style: "normal" as const },
  ];
}

/** Las fuentes se leen una sola vez por proceso. */
export const fuentesOg = () => (fuentes ??= cargarFuentes());

let iso: Promise<string> | null = null;
/** El isotipo de Kora, listo para un <img>. */
export function isoOg(): Promise<string> {
  return (iso ??= readFile(join(process.cwd(), "public/kora/kori-moneda.svg"), "utf8").then((svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`));
}

let logo: Promise<string> | null = null;
/** El logo completo (moneda y palabra), listo para un <img>. */
export function logoOg(): Promise<string> {
  return (logo ??= readFile(join(process.cwd(), "public/kora/logo.svg"), "utf8").then((svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`));
}

/**
 * Una foto del bucket como PNG cuadrado (el dibujante de imágenes no entiende WebP). null si no se pudo:
 * la imagen se arma igual, sin esa foto.
 */
export async function fotoOg(ruta: string | null | undefined, lado = 600): Promise<string | null> {
  if (!ruta) return null;
  try {
    const r = await fetch(urlFoto(ruta));
    if (!r.ok) return null;
    const png = await sharp(Buffer.from(await r.arrayBuffer())).resize(lado, lado, { fit: "cover" }).png().toBuffer();
    return `data:image/png;base64,${png.toString("base64")}`;
  } catch {
    return null;
  }
}

/** El logo de Kora, igual que en la app. */
export function LogoOg({ logo, escala = 1 }: { logo: string; escala?: number }) {
  return (
    <div style={{ display: "flex", alignSelf: "flex-start" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={logo} width={152 * escala} height={48 * escala} alt="" />
    </div>
  );
}

/** Una foto pegada como sticker: borde blanco grueso, sombra dura y un giro. Sin foto, un cuadro limón con el isotipo. */
export function StickerOg({ foto, lado, giro, iso, sombra = COLOR.tealOscuro }: { foto: string | null; lado: number; giro: number; iso: string; sombra?: string }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: lado,
        height: lado,
        background: COLOR.limon,
        border: `8px solid ${COLOR.blanco}`,
        borderRadius: 28,
        boxShadow: `10px 10px 0 0 ${sombra}`,
        transform: `rotate(${giro}deg)`,
        overflow: "hidden",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {foto ? <img src={foto} width={lado - 16} height={lado - 16} alt="" style={{ objectFit: "cover" }} /> : <img src={iso} width={lado / 2.5} height={lado / 2.5} alt="" />}
    </div>
  );
}

/** Si la tienda o el producto ya no existen: la marca sola, para que el enlace igual se vea bien. */
export function VaciaOg({ logo }: { logo: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: "100%", background: COLOR.crema }}>
      <LogoOg logo={logo} escala={3} />
    </div>
  );
}
