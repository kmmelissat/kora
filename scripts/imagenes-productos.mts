// Fotos de producto de la landing (public/landing/productos/*.webp): las 12 fichas de ejemplo de la portada.
// Cada imagen se cobra; por defecto solo se generan las que falten y en calidad media (opciones en opcionesImagenes.mts).
//
//   pnpm imagenes-productos                      genera las que falten
//   pnpm imagenes-productos --solo=bolso-de-cuero  solo esa
import { mkdirSync } from "node:fs";
import { writeFile } from "node:fs/promises";
import OpenAI from "openai";
import sharp from "sharp";
import { opcionesImagenes } from "./opcionesImagenes.mts";

const ESTILO =
  "Fotografía real de producto, como la sacaría con un buen celular una persona que vende por Instagram: luz natural de ventana, " +
  "fondo simple (tela clara o madera clara), composición cuadrada con el producto centrado y completo, enfoque nítido, colores naturales. " +
  "Sin texto, sin logos, sin marcas, sin personas ni manos, sin marcos ni ilustración.";

const PRODUCTOS: Record<string, string> = {
  "chaqueta-negra": "Una chaqueta negra de mezclilla doblada sobre una cama de sábanas blancas",
  "set-de-brochas": "Un set de brochas de maquillaje con mango de madera clara y cerdas suaves, sobre una mesa de mármol blanco",
  "taza-floral": "Una taza de cerámica blanca con flores pintadas, sobre una mesa de madera clara junto a una ventana",
  "bolso-de-cuero": "Un bolso de cuero café con asa corta, sobre una silla de madera clara",
  "aretes-plateados": "Un par de aretes plateados pequeños sobre una superficie de piedra clara, en primer plano",
  "zapatillas-blancas": "Un par de zapatillas blancas limpias sobre un piso de madera clara",
  "lip-gloss": "Un lip gloss rosado con su tapa, sobre una tela de lino beige, en primer plano",
  "cartera-mini": "Una cartera pequeña de cuero beige cerrada, sobre una mesa de madera clara",
  "gorra-beige": "Una gorra de tela color beige sobre una superficie de madera clara",
  "vela-de-soya": "Una vela de soya en un frasco de vidrio ámbar, encendida, sobre una mesa de madera",
  "collar-dorado": "Un collar dorado delgado con un dije pequeño, sobre una tela de lino blanca",
  "blusa-de-lino": "Una blusa de lino color crema doblada sobre una sábana blanca",
};

if (!process.env.OPENAI_API_KEY) {
  console.error("Falta OPENAI_API_KEY en .env.local");
  process.exit(1);
}
mkdirSync("public/landing/productos", { recursive: true });
const { calidad, toca } = opcionesImagenes(Object.keys(PRODUCTOS));
const openai = new OpenAI();

await Promise.all(
  Object.entries(PRODUCTOS).map(async ([nombre, objeto]) => {
    const ruta = `public/landing/productos/${nombre}.webp`;
    if (!toca(nombre, ruta)) return console.log(`· ${nombre}: ya está`);
    const r = await openai.images.generate({ model: "gpt-image-2", prompt: `${objeto}. ${ESTILO}`, size: "1024x1024", quality: calidad, n: 1 });
    const b64 = r.data?.[0]?.b64_json;
    if (!b64) return console.warn(`   ✗ ${nombre}: vino vacía`);
    await writeFile(ruta, await sharp(Buffer.from(b64, "base64")).resize(480, 480).webp({ quality: 85 }).toBuffer());
    console.log(`   ✓ ${nombre}`);
  }),
);
