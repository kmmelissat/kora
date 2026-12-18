// Capturas de pantallas para revisar un cambio visual con evidencia, no de memoria.
// Uso: con `pnpm dev` corriendo, `pnpm capturas` (por defecto /landing-nueva y /) o `pnpm capturas /marketplace /c/mi-tienda`.
// Guarda en capturas/<fecha>/ una imagen por ruta, ancho (celular 390, escritorio 1440) y tema (claro, oscuro),
// más una con movimiento reducido para ver dónde quedan las animaciones de GSAP al terminar.
// La primera vez: `npx playwright install chromium`. Otra URL: CAPTURAS_URL=https://… pnpm capturas
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";

const BASE = process.env.CAPTURAS_URL ?? "http://localhost:3000";
const rutas = process.argv.slice(2).length ? process.argv.slice(2) : ["/landing-nueva", "/"];
const ANCHOS = [
  { nombre: "celular", width: 390, height: 844 },
  { nombre: "escritorio", width: 1440, height: 900 },
];
const TEMAS = ["light", "dark"] as const;

try {
  await fetch(BASE);
} catch {
  console.error(`No responde ${BASE}. Levantá la app con \`pnpm dev\` y volvé a correr \`pnpm capturas\`.`);
  process.exit(1);
}

const carpeta = `capturas/${new Date().toISOString().slice(0, 16).replace(":", "-")}`;
mkdirSync(carpeta, { recursive: true });
const navegador = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});

const nombreDe = (ruta: string) => ruta.replace(/^\//, "").replace(/\//g, "_") || "inicio";

async function capturar(ruta: string, ancho: (typeof ANCHOS)[number], tema: (typeof TEMAS)[number], quieto: boolean) {
  const pagina = await navegador.newPage({
    viewport: { width: ancho.width, height: ancho.height },
    deviceScaleFactor: 2,
    colorScheme: tema,
    reducedMotion: quieto ? "reduce" : "no-preference",
  });
  await pagina.goto(BASE + ruta, { waitUntil: "networkidle" });
  // Baja hasta el final para que los ScrollTrigger corran, y vuelve arriba
  await pagina.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 120));
    }
    window.scrollTo(0, 0);
  });
  await pagina.waitForTimeout(800);
  const archivo = `${carpeta}/${nombreDe(ruta)}-${ancho.nombre}-${tema === "light" ? "claro" : "oscuro"}${quieto ? "-quieto" : ""}.png`;
  await pagina.screenshot({ path: archivo, fullPage: true });
  await pagina.close();
  return archivo;
}

for (const ruta of rutas) {
  for (const ancho of ANCHOS) for (const tema of TEMAS) console.log(await capturar(ruta, ancho, tema, false));
  console.log(await capturar(ruta, ANCHOS[0], "light", true));
}
await navegador.close();
console.log(`Listo: ${carpeta}`);
