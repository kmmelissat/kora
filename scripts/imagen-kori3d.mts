// Kori en 3D para el hero de la landing (public/landing/kori-3d-*.webp), hecho con OpenAI a partir del Kori del logo, fondo transparente.
//
//   pnpm imagen-kori3d          genera 2 opciones (kori-3d-1.webp y kori-3d-2.webp)

import { writeFile } from "node:fs/promises";
import OpenAI, { toFile } from "openai";
import sharp from "sharp";

const PROMPT =
  "Convierte esta moneda personaje en una ilustración 3D renderizada: una moneda gruesa, de frente y apenas girada, color lima brillante, " +
  "con borde acanalado, un aro interior azul marino y la misma carita: un ojo con forma de estrella de cuatro puntas, el otro guiñando, y una sonrisa grande abierta. " +
  "Acabado suave y aterciopelado, como plástico mate de juguete, con luz suave, reflejos delicados y volumen. " +
  "SOLO la moneda, centrada y completa. Fondo liso magenta puro (#FF00FF), sin degradados ni sombra en el piso. Sin bolsos, sin cajas, sin tickets, sin monedas sueltas, sin gráficas, sin tarjetas, sin texto, sin texto.";

if (!process.env.OPENAI_API_KEY) {
  console.error("Falta OPENAI_API_KEY en .env.local");
  process.exit(1);
}
const ref = await sharp("public/kora/kori-moneda.svg", { density: 300 }).resize(1024, 1024, { fit: "contain", background: { r: 255, g: 255, b: 255, alpha: 0 } }).png().toBuffer();
const r = await new OpenAI().images.edit({
  model: "gpt-image-2",
  image: await toFile(ref, "kori.png", { type: "image/png" }),
  prompt: PROMPT,
  size: "1024x1024",
  quality: "high",
  output_format: "png",
  n: 2,
});
for (const [i, d] of (r.data ?? []).entries()) {
  if (!d.b64_json) continue;
  // gpt-image-2 no hace fondo transparente: se pide magenta liso y se quita aquí (alfa según qué tan magenta es cada pixel)
  const { data, info } = await sharp(Buffer.from(d.b64_json, "base64")).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let k = 0; k < data.length; k += 4) {
    const m = Math.min(data[k], data[k + 2]) - data[k + 1]; // cuánto magenta hay: rojo y azul altos con verde bajo
    const a = Math.max(0, Math.min(1, 1 - (m - 40) / 120));
    data[k + 3] = Math.round(a * 255);
    if (a < 1) {
      const quitar = Math.max(0, m) * (1 - a);
      data[k] = Math.max(0, data[k] - quitar);
      data[k + 2] = Math.max(0, data[k + 2] - quitar);
    }
  }
  await writeFile(`public/landing/kori-3d-${i + 1}.webp`, await sharp(data, { raw: info }).webp({ quality: 92, alphaQuality: 100 }).toBuffer());
  console.log(`✓ kori-3d-${i + 1}`);
}
