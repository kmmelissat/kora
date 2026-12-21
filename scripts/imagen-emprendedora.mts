// La escena de la emprendedora del hero de la landing (public/landing/emprendedora-escena-*.webp), hecha con OpenAI.
//
//   pnpm imagen-emprendedora          genera 2 opciones (emprendedora-escena-1.webp y emprendedora-escena-2.webp)

import { writeFile } from "node:fs/promises";
import OpenAI from "openai";
import sharp from "sharp";

const PROMPT =
  "Fotografía documental, natural y cálida, de una emprendedora latinoamericana de unos 30 años que vende por Instagram y WhatsApp, empacando un pedido en la mesa de " +
  "trabajo de su casa: sonríe mirando el paquete que cierra con cinta, sin posar para la cámara. En la mesa hay cajas de cartón kraft, bolsitas con etiquetas, papel de " +
  "seda y un celular apoyado mostrando un chat. Detrás, estantes de madera con sus productos (velas, bolsos, accesorios, cerámica). Luz natural suave de ventana, " +
  "colores cálidos, profundidad de campo baja, estilo editorial real, nada de stock genérico. Encuadre vertical, de la cintura para arriba, con aire arriba. " +
  "Sin texto legible, sin logotipos.";

if (!process.env.OPENAI_API_KEY) {
  console.error("Falta OPENAI_API_KEY en .env.local");
  process.exit(1);
}
const r = await new OpenAI().images.generate({ model: "gpt-image-2", prompt: PROMPT, size: "1024x1536", quality: "high", output_format: "png", n: 2 });
for (const [i, d] of (r.data ?? []).entries()) {
  if (!d.b64_json) continue;
  await writeFile(`public/landing/emprendedora-escena-${i + 1}.webp`, await sharp(Buffer.from(d.b64_json, "base64")).webp({ quality: 88 }).toBuffer());
  console.log(`✓ emprendedora-escena-${i + 1}`);
}
