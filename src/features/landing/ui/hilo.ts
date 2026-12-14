import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { DER } from "./camino";

gsap.registerPlugin(Draggable, InertiaPlugin);

const PUNTOS = 420;
const entre = (a: number, b: number, t: number) => a + (b - a) * t;
const suave = (v: number) => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

/**
 * El enredo: un hilo hecho maraña, con las preocupaciones colgadas, que se estira hasta quedar recto.
 * `pintar(p)` va de 0 (maraña) a 1 (recto); se desenreda desde el principio del hilo hacia el final.
 * Con mouse, las etiquetas se agarran y se tiran: arrastran su pedazo de maraña, que igual termina recto.
 * En pantallas anchas termina horizontal; en angostas, vertical, para que las etiquetas no se encimen.
 */
export function armarHilo(seccion: HTMLElement) {
  const caja = seccion.querySelector<HTMLElement>(".en-fijo")!;
  const trazos = caja.querySelectorAll("path");
  const cosas = Array.from(caja.querySelectorAll<HTMLElement>(".en-cosas li"));
  seccion.classList.add("en-hilado");
  // Cuánto movió la persona cada etiqueta, y dónde está en la fila (de 0 a 1).
  const movidas = cosas.map((_, i) => ({ u: (i + 0.5) / cosas.length, x: 0, y: 0 }));
  let ultimo = 0;

  const pintar = (p: number) => {
    ultimo = p;
    const w = caja.clientWidth;
    const h = caja.clientHeight;
    const ancho = w >= 860;
    const punto = (u: number) => {
      const k = suave(p * 1.9 - u * 0.8);
      const x = w / 2 + Math.sin(u * 47) * w * 0.2 * Math.sin(u * 3.1 + 0.4) + Math.cos(u * 23) * w * 0.08;
      const y = h / 2 + Math.cos(u * 39) * h * 0.18 + Math.sin(u * 61) * h * 0.06;
      let dx = 0;
      let dy = 0;
      for (const m of movidas) {
        const peso = Math.exp(-(((u - m.u) / 0.035) ** 2));
        dx += m.x * peso;
        dy += m.y * peso;
      }
      return { k, x: entre(x + dx, ancho ? w * (0.04 + u * 0.88) : w / 2, k), y: entre(y + dy, ancho ? h * 0.55 : h * (0.25 + u * 0.5), k) };
    };
    // Sale hacia abajo por el margen, donde lo toma `camino.ts`.
    const primero = punto(0);
    let d = `M${primero.x.toFixed(1)},${primero.y.toFixed(1)}`;
    for (let i = 1; i <= PUNTOS; i++) {
      const { x, y } = punto(i / PUNTOS);
      d += `L${x.toFixed(1)},${y.toFixed(1)}`;
    }
    const fin = punto(1);
    d += ` C${w * DER},${fin.y} ${w * DER},${fin.y + 40} ${w * DER},${h + 10}`;
    trazos.forEach((t) => t.setAttribute("d", d));
    cosas.forEach((el, i) => {
      const { x, y, k } = punto((i + 0.5) / cosas.length);
      const lado = i % 2 ? 1 : -1;
      // Recto, las etiquetas se turnan: arriba y abajo (o izquierda y derecha) del hilo.
      const dx = ancho ? 0 : lado * (el.offsetWidth / 2 + 14) * k;
      const dy = ancho ? lado * 38 * k : 0;
      el.style.transform = `translate(${x + dx}px,${y + dy}px) translate(-50%,-50%) rotate(${(1 - k) * lado * 14}deg)`;
      el.toggleAttribute("data-suelta", k > 0.9);
    });
  };

  // En táctil no: el dedo que agarra una etiqueta es el mismo que baja la página.
  const agarres = window.matchMedia("(pointer: fine)").matches
    ? cosas.map((el, i) => {
        const movida = movidas[i];
        const proxy = document.createElement("div");
        const mover = function (this: Draggable) {
          movida.x = this.x;
          movida.y = this.y;
          pintar(ultimo);
        };
        return Draggable.create(proxy, {
          trigger: el,
          type: "x,y",
          inertia: true,
          onPress() {
            // Los topes: la etiqueta no sale de la pantalla.
            const c = el.getBoundingClientRect();
            const base = caja.getBoundingClientRect();
            this.applyBounds({ minX: this.x - (c.left - base.left), maxX: this.x + (base.right - c.right), minY: this.y - (c.top - base.top), maxY: this.y + (base.bottom - c.bottom) });
          },
          onDrag: mover,
          onThrowUpdate: mover,
        })[0];
      })
    : [];

  return {
    pintar,
    limpiar: () => {
      agarres.forEach((a) => a.kill());
      seccion.classList.remove("en-hilado");
      cosas.forEach((el) => {
        el.style.transform = "";
        el.removeAttribute("data-suelta");
      });
      trazos.forEach((t) => t.removeAttribute("d"));
    },
  };
}
