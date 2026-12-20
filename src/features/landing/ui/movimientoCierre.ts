import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * El final de la portada (Secciones.tsx, `Cierre`): la barra de arriba crece hasta ser la tarjeta de la lista de espera, y de fondo se
 * arma un mosaico de píxeles que se enciende donde pasa el cursor. No pinta nada del HTML: lee los `data-*`.
 */

const PASO = 30; // lado de cada píxel del mosaico, en px

type Celda = { umbral: number; tono: number; energia: number };

/** Un tono de la paleta de Kora, leído de los tokens de globals.css para no repetir hexadecimales. */
const tokens = (nombres: string[]) => {
  const css = getComputedStyle(document.documentElement);
  return nombres.map((n) => css.getPropertyValue(n).trim());
};

/**
 * El mosaico: una cuadrícula de píxeles que se va llenando en orden al azar según `progreso.p` (0 a 1) y que, con puntero, se enciende
 * en lima cerca del cursor y se apaga despacio. Solo dibuja mientras la sección está a la vista.
 */
export function mosaicoDeFondo(cierre: HTMLElement, conPuntero: boolean, estatico = false) {
  const lienzo = cierre.querySelector<HTMLCanvasElement>("[data-pixeles]");
  const ctx = lienzo?.getContext("2d");
  const progreso = { p: estatico ? 1 : 0 };
  if (!lienzo || !ctx) return { progreso, kill: () => {} };

  const [suave, medio, fuerte, lima, limaClaro] = tokens(["--color-violeta-4", "--color-violeta-5", "--color-violeta-9", "--color-lima-9", "--color-lima-5"]);
  const paleta = [suave, suave, suave, suave, suave, medio, medio, medio, medio, limaClaro, limaClaro, fuerte];
  let columnas = 0;
  let filas = 0;
  let celdas: Celda[] = [];
  const cursor = { x: -9999, y: -9999 };

  const medir = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const ancho = lienzo.offsetWidth;
    const alto = lienzo.offsetHeight;
    lienzo.width = ancho * dpr;
    lienzo.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    columnas = Math.ceil(ancho / PASO);
    filas = Math.ceil(alto / PASO);
    celdas = Array.from({ length: columnas * filas }, () => ({ umbral: Math.random(), tono: Math.floor(Math.random() * paleta.length), energia: 0 }));
  };
  medir();

  const pintar = () => {
    ctx.clearRect(0, 0, lienzo.offsetWidth, lienzo.offsetHeight);
    const R = 130;
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        const celda = celdas[f * columnas + c];
        const x = c * PASO;
        const y = f * PASO;
        if (conPuntero) {
          const d = Math.hypot(x + PASO / 2 - cursor.x, y + PASO / 2 - cursor.y);
          if (d < R) celda.energia = Math.max(celda.energia, 1 - d / R);
        }
        celda.energia *= 0.93;
        // La cuadrícula se llena en orden al azar; las celdas del borde de la zona llena aparecen creciendo
        const aparece = Math.min(1, Math.max(0, (progreso.p * 1.25 - celda.umbral) * 6));
        const e = celda.energia;
        if (aparece <= 0.01 && e < 0.02) continue;
        const lado = (PASO - 2) * Math.min(1, aparece) * (1 + e * 0.12);
        const off = (PASO - lado) / 2;
        ctx.fillStyle = e > 0.18 ? lima : paleta[celda.tono];
        ctx.globalAlpha = e > 0.18 ? Math.min(1, 0.45 + e) : 1;
        ctx.fillRect(x + off, y + off, lado, lado);
      }
    }
    ctx.globalAlpha = 1;
  };

  const mover = (ev: PointerEvent) => {
    const r = lienzo.getBoundingClientRect();
    cursor.x = ev.clientX - r.left;
    cursor.y = ev.clientY - r.top;
  };
  let activo = false;
  const vista = ScrollTrigger.create({
    trigger: cierre,
    start: "top bottom",
    end: "bottom top",
    refreshPriority: -1,
    onToggle: (s) => {
      if (s.isActive && !activo) {
        activo = true;
        gsap.ticker.add(pintar);
      } else if (!s.isActive && activo) {
        activo = false;
        gsap.ticker.remove(pintar);
      }
    },
  });
  window.addEventListener("resize", medir);
  if (conPuntero) window.addEventListener("pointermove", mover);
  return {
    progreso,
    kill: () => {
      if (activo) gsap.ticker.remove(pintar);
      vista.kill();
      window.removeEventListener("resize", medir);
      window.removeEventListener("pointermove", mover);
    },
  };
}

/**
 * Escritorio con movimiento: la sección del cierre se ancla y la barra de arriba, sin moverse de su centro, se estira hacia abajo y a
 * los lados hasta tener el tamaño de la tarjeta; sigue oscura, la tarjeta real toma su lugar y su contenido entra por partes.
 * Mientras tanto el mosaico de píxeles se va armando (`progreso.p`).
 */
export function barraSeVuelveTarjeta(cierre: HTMLElement, progreso: { p: number }) {
  const barra = document.querySelector<HTMLElement>('[data-e="nav"]');
  const caja = cierre.querySelector<HTMLElement>("[data-ticket]");
  const tarjeta = cierre.querySelector<HTMLElement>("[data-ticket-in]");
  if (!barra || !caja || !tarjeta) return;

  const partes = Array.from(cierre.querySelectorAll<HTMLElement>("[data-card-item]"));
  const letras = Array.from(cierre.querySelectorAll<HTMLElement>("[data-letras] .lt"));
  const hijos = Array.from(barra.children);
  // Donde queda la tarjeta mientras la sección está anclada (arriba de la sección = arriba de la pantalla)
  const destino = () => {
    const s = cierre.getBoundingClientRect();
    const t = caja.getBoundingClientRect();
    return { y: t.top - s.top, w: t.width, h: tarjeta.offsetHeight };
  };

  gsap.set(tarjeta, { autoAlpha: 0 });
  gsap.set(partes, { autoAlpha: 0, y: 24 });
  gsap.set(letras, { yPercent: 120, rotate: () => gsap.utils.random(-18, 18) });
  gsap.set(barra, { maxWidth: "none" });

  // Antes de anclarse (la sección sube a la pantalla) el mosaico ya empieza a armarse, para que al llegar arriba no esté vacía
  const ENTRADA = 0.4;
  ScrollTrigger.create({
    trigger: cierre,
    start: "top bottom",
    end: "top top",
    refreshPriority: -1,
    onUpdate: (s) => {
      if (!tl.scrollTrigger?.isActive) progreso.p = ENTRADA * s.progress;
    },
  });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: cierre, start: "top top", end: "+=170%", pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: -1 },
  });
  // El mosaico sigue armándose durante todo el recorrido
  tl.fromTo(progreso, { p: ENTRADA }, { p: 1, duration: 0.85, immediateRender: false }, 0)
    // Los enlaces se funden mientras la barra empieza a abrirse
    .to(hijos, { autoAlpha: 0, duration: 0.1, ease: "power1.out" }, 0)
    // La barra se deforma (centrada) hasta la tarjeta, y siempre oscura, igual que la tarjeta
    .to(barra, { top: () => destino().y, width: () => destino().w, height: () => destino().h, borderRadius: 28, boxShadow: "0 50px 90px -40px rgb(30 20 88 / 0.55)", duration: 0.42, ease: "power2.inOut" }, 0)
    // Relevo en cruce: la tarjeta real aparece mientras la barra aún está, sin momento vacío
    .to(tarjeta, { autoAlpha: 1, duration: 0.08, ease: "none" }, 0.34)
    .set(barra, { autoAlpha: 0 }, 0.43)
    .to(letras, { yPercent: 0, rotate: 0, duration: 0.16, ease: "back.out(1.8)", stagger: 0.01 }, 0.34)
    .to(partes, { autoAlpha: 1, y: 0, duration: 0.14, ease: "power2.out", stagger: 0.04 }, 0.36)
    .to({}, { duration: 0.3 });
  return tl;
}
