"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { aDolares, gananciaEnElConteo } from "@/domain";
import { formatearDolaresSueltos } from "@/lib/formato";

const CENTRO = "78% 50%";
// Cuánto se inclina el teléfono en cada capítulo (grados): lo justo para que se sienta vivo
const GIROS = [0, -3, 2, -2, 0];

type Linea = gsap.core.Timeline;
const qs = <T extends Element = HTMLElement>(raiz: ParentNode, sel: string) => Array.from(raiz.querySelectorAll<T>(sel));

/** Un toque de dedo sobre `el` en el segundo `t`: aparece grande, se achica al tocar y se desvanece. */
function toque(tl: Linea, el: Element | null | undefined, t: number) {
  const marca = el?.querySelector("[data-toque]");
  if (!marca) return;
  tl.fromTo(marca, { autoAlpha: 0, scale: 1.9 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: "power2.out" }, t)
    .to(marca, { scale: 0.75, duration: 0.12 }, t + 0.24)
    .to(marca, { autoAlpha: 0, scale: 1.3, duration: 0.3 }, t + 0.36);
}

/**
 * Una animación por pantalla del teléfono. Cada una arma su línea de tiempo en pausa y en su primer cuadro (con `fromTo`, así
 * repetirla desde el inicio siempre parte limpia). Se dispara cuando la pantalla llega, y de nuevo cada vez que se vuelve a ella.
 */
const PANTALLAS: Record<string, (raiz: HTMLElement, espera: number) => Linea> = {
  // La vitrina: las tarjetas suben una a una y alguien toca el bolso, se abre la hoja y compra
  tienda(raiz, espera) {
    const tl = gsap.timeline({ paused: true, delay: espera });
    tl.fromTo(qs(raiz, "[data-tarjeta]"), { autoAlpha: 0, y: 26, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.09, ease: "back.out(1.5)" }, 0)
      .fromTo(qs(raiz, "[data-pastilla]"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "back.out(1.6)" }, 0.55)
      .fromTo(qs(raiz, "[data-corazon]"), { scale: 0.4 }, { scale: 1, duration: 0.7, ease: "elastic.out(1.1,0.4)" }, 0.9);
    toque(tl, raiz.querySelector('[data-tarjeta="1"]'), 2);
    tl.fromTo(qs(raiz, "[data-velo]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.35 }, 2.5)
      .fromTo(qs(raiz, "[data-hoja]"), { autoAlpha: 1, yPercent: 105 }, { yPercent: 0, duration: 0.6, ease: "power4.out" }, 2.5)
      .fromTo(qs(raiz, "[data-comprar-a]"), { autoAlpha: 1 }, { autoAlpha: 1, duration: 0.01 }, 2.5);
    toque(tl, raiz.querySelector("[data-hoja] [data-comprar-a]")?.parentElement, 3.7);
    tl.to(qs(raiz, "[data-comprar-a]"), { autoAlpha: 0, duration: 0.15 }, 3.95)
      .fromTo(qs(raiz, "[data-comprar-b]"), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, 3.95)
      .to(qs(raiz, "[data-hoja]"), { yPercent: 105, duration: 0.5, ease: "power3.in" }, 5)
      .to(qs(raiz, "[data-velo]"), { autoAlpha: 0, duration: 0.4 }, 5.1)
      .set(qs(raiz, "[data-hoja]"), { autoAlpha: 0 }, 5.6)
      .set(qs(raiz, "[data-comprar-b]"), { autoAlpha: 0 }, 5.6);
    return tl;
  },

  // El chat: llegan los mensajes de a uno y al final la otra persona "escribe"
  chat(raiz, espera) {
    const tl = gsap.timeline({ paused: true, delay: espera });
    const mensajes = qs(raiz, "[data-msg]");
    mensajes.forEach((m, i) => {
      const mia = m.className.includes("self-end");
      tl.fromTo(m, { autoAlpha: 0, y: 16, scale: 0.86, transformOrigin: mia ? "100% 100%" : "0% 100%" }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(1.7)" }, 0.15 + i * 0.5);
    });
    const fin = 0.15 + mensajes.length * 0.5;
    tl.fromTo(qs(raiz, "[data-escribiendo]"), { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.3 }, fin)
      .fromTo(qs(raiz, "[data-punto]"), { y: 0, opacity: 0.4 }, { y: -3.5, opacity: 1, duration: 0.35, stagger: 0.14, repeat: 7, yoyo: true, ease: "sine.inOut" }, fin);
    return tl;
  },

  // Cargar un producto: la foto entra, los datos se escriben, la ganancia sale sola y el enlace se copia
  producto(raiz, espera) {
    const tl = gsap.timeline({ paused: true, delay: espera });
    tl.fromTo(qs(raiz, "[data-foto]"), { autoAlpha: 0, scale: 1.08 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "power3.out" }, 0)
      .fromTo(qs(raiz, "[data-campo]"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.13, ease: "power2.out" }, 0.3);
    qs(raiz, "[data-valor]").forEach((v, i) => {
      const final = v.dataset.final ?? (v.dataset.final = v.textContent ?? "");
      const p = { n: 0 };
      v.textContent = "";
      tl.fromTo(
        p,
        { n: 0 },
        {
          n: 1,
          duration: 0.45,
          ease: "none",
          onUpdate: () => {
            v.textContent = final.slice(0, Math.ceil(final.length * p.n));
          },
        },
        0.55 + i * 0.22,
      );
    });
    toque(tl, raiz.querySelector("[data-copiar]"), 2.7);
    toque(tl, raiz.querySelector("[data-guardar]"), 3.1);
    tl.fromTo(qs(raiz, "[data-gana]"), { autoAlpha: 0, scale: 0.8, y: 14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.9)" }, 1.55)
      .fromTo(qs(raiz, "[data-enlace]"), { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power3.out" }, 1.85)
      .fromTo(qs(raiz, "[data-copiar]"), { scale: 1 }, { scale: 0.88, duration: 0.12, yoyo: true, repeat: 1 }, 2.9)
      .fromTo(qs(raiz, "[data-copiar-a]"), { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.15 }, 2.95)
      .fromTo(qs(raiz, "[data-copiar-b]"), { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2.2)" }, 2.95)
      .fromTo(qs(raiz, "[data-guardar]"), { scale: 1 }, { scale: 1.12, duration: 0.18, yoyo: true, repeat: 1 }, 3.3)
      .add(() => {
        const t = raiz.querySelector<HTMLElement>("[data-guardar-texto]");
        if (t?.dataset.final) t.textContent = "✓ " + t.dataset.final;
      }, 3.4)
      .add(() => {
        const t = raiz.querySelector<HTMLElement>("[data-guardar-texto]");
        if (t) t.textContent = t.dataset.inicial ?? t.textContent;
      }, 0.001);
    const t = raiz.querySelector<HTMLElement>("[data-guardar-texto]");
    if (t) t.dataset.inicial = t.dataset.inicial ?? t.textContent ?? "";
    return tl;
  },

  // Los pedidos: la lista entra, llega un aviso de pago y el #11 pasa de Pendiente a Pagado con un destello
  pedidos(raiz, espera) {
    const tl = gsap.timeline({ paused: true, delay: espera });
    tl.fromTo(qs(raiz, "[data-fila]"), { autoAlpha: 0, x: 34 }, { autoAlpha: 1, x: 0, duration: 0.5, stagger: 0.1, ease: "power3.out" }, 0.1)
      .fromTo(qs(raiz, "[data-banner]"), { autoAlpha: 1, yPercent: -140, scale: 0.94 }, { yPercent: 0, scale: 1, duration: 0.7, ease: "back.out(1.5)" }, 1.1)
      .to(qs(raiz, "[data-banner]"), { yPercent: -140, autoAlpha: 0, duration: 0.5, ease: "power3.in" }, 3.4);
    const a = qs(raiz, "[data-chip-a]")[0];
    const b = qs(raiz, "[data-chip-b]")[0];
    if (a && b) {
      const fila = a.closest("[data-fila]");
      toque(tl, a.parentElement, 2.3);
      tl.fromTo(a, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.2 }, 2.65)
        .fromTo(b, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(3)" }, 2.65);
      if (fila) tl.fromTo(fila, { backgroundColor: "rgba(25,181,165,0)" }, { backgroundColor: "rgba(25,181,165,0.16)", duration: 0.35, yoyo: true, repeat: 1 }, 2.65);
    }
    return tl;
  },

  // La ganancia: la línea se dibuja, el número cuenta, el punto de hoy late y la barra se llena por partes
  ganancia(raiz, espera) {
    const tl = gsap.timeline({ paused: true, delay: espera });
    const el = qs(raiz, "[data-cuenta]")[0];
    const total = Number(el?.dataset.cuenta ?? 0);
    const p = { v: 0 };
    if (el) el.textContent = formatearDolaresSueltos(0);
    tl.fromTo(qs(raiz, "[data-trazo]"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.7, ease: "power2.inOut" }, 0.1)
      .fromTo(qs(raiz, "[data-area]"), { autoAlpha: 0 }, { autoAlpha: 1, duration: 1.2, ease: "power1.in" }, 0.7);
    if (el) {
      tl.fromTo(
        p,
        { v: 0 },
        {
          v: 1,
          duration: 1.7,
          ease: "power2.inOut",
          onUpdate: () => {
            el.textContent = formatearDolaresSueltos(aDolares(gananciaEnElConteo(total, p.v)));
          },
        },
        0.1,
      );
    }
    tl.fromTo(qs(raiz, "[data-fin]"), { autoAlpha: 0, scale: 0, transformOrigin: "50% 50%" }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(3)" }, 1.75)
      .fromTo(qs(raiz, "[data-tip]"), { autoAlpha: 0, y: 8, scale: 0.7 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: "back.out(2.4)" }, 1.85)
      .fromTo(qs(raiz, "[data-seg]"), { scaleX: 0 }, { scaleX: 1, duration: 0.7, stagger: 0.18, ease: "power3.out" }, 1.2)
      .fromTo(qs(raiz, "[data-fila]"), { autoAlpha: 0, x: -14 }, { autoAlpha: 1, x: 0, duration: 0.4, stagger: 0.12, ease: "power2.out" }, 1.4);
    return tl;
  },
};

/**
 * El movimiento de toda la portada. No pinta nada: lee los `data-*` del HTML (data-cap, data-fondo, data-pantalla, data-tipo,
 * data-sat, data-flota, data-inclina, data-progreso, data-rev, data-linea) y los anima. Con "menos movimiento" no hace nada y
 * la página queda estática y completa (cada capítulo con su fondo y su teléfono).
 */
export function Movimiento() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const arrastrables: { kill: () => void }[] = [];
    ScrollTrigger.config({ ignoreMobileResize: true });

    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tic = (tiempo: number) => lenis.raf(tiempo * 1000);
    gsap.ticker.add(tic);
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)", puntero: "(hover: hover) and (pointer: fine)" }, (contexto) => {
      const { motion, desktop, puntero } = contexto.conditions as { motion: boolean; desktop: boolean; puntero: boolean };
      if (!motion) return;

      const todos = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
      const capitulos = todos("[data-cap]");

      // El primer capítulo entra al cargar: el texto sube, el resaltado se dibuja y el teléfono se levanta
      gsap.from(capitulos[0].querySelectorAll("[data-rev]"), { autoAlpha: 0, y: 36, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.1 });
      gsap.fromTo(capitulos[0].querySelectorAll("mark"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power3.inOut", delay: 0.8 });
      if (desktop) gsap.from("[data-telefono]", { autoAlpha: 0, y: 90, rotate: 4, duration: 1.4, ease: "power3.out", delay: 0.2 });

      // Todo lo que aparece suavemente al llegar (menos lo del primer capítulo y, en escritorio, lo de la historia)
      todos("[data-rev]").forEach((el) => {
        const cap = el.closest("[data-cap]");
        if (cap === capitulos[0]) return;
        if (cap && desktop) return;
        gsap.from(el, { autoAlpha: 0, y: 32, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: el.closest("[data-entrada]") ? "top 66%" : "top 88%", once: true } });
      });

      // Las líneas (de la lista de funciones, de "quién la hace") se dibujan al bajar
      todos("[data-linea]").forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 90%", end: "top 60%", scrub: 0.6 } });
      });

      // Los titulares de abajo entran palabra por palabra, pero cada sección a su manera
      const ENTRADAS_PALABRAS: Record<string, gsap.TweenVars> = {
        mascara: { yPercent: 115, rotate: 5, duration: 0.95, stagger: 0.06, ease: "power4.out" },
        giro: { rotationX: -95, transformOrigin: "50% 100%", y: 24, autoAlpha: 0, duration: 0.9, stagger: 0.09, ease: "back.out(1.6)" },
        desenfoque: { filter: "blur(14px)", autoAlpha: 0, y: 26, scale: 1.12, duration: 1.1, stagger: 0.1, ease: "power3.out" },
      };
      todos("[data-palabras]").forEach((titular) => {
        const variante = ENTRADAS_PALABRAS[titular.dataset.palabras ?? "mascara"] ?? ENTRADAS_PALABRAS.mascara;
        if (titular.dataset.palabras === "giro") gsap.set(titular, { perspective: 700 });
        gsap.from(titular.querySelectorAll(".wd"), { ...variante, scrollTrigger: { trigger: titular, start: "top 80%", once: true } });
      });

      // Cada sección entra distinto: onda que se desliza, iris que se abre, cortina que cruza, domo que se ensancha y persianas que suben
      todos("[data-onda]").forEach((onda) => gsap.fromTo(onda, { xPercent: 0 }, { xPercent: -50, duration: 14, ease: "none", repeat: -1 }));
      const entrada = (nombre: string) => document.querySelector<HTMLElement>(`[data-entrada="${nombre}"]`);
      const barrido = { trigger: null as Element | null, start: "top 90%", end: "top 25%", scrub: 0.7 };
      const iris = entrada("iris");
      if (iris) gsap.fromTo(iris.querySelector("[data-capa]"), { clipPath: "circle(0% at 50% 14%)" }, { clipPath: "circle(125% at 50% 14%)", ease: "none", scrollTrigger: { ...barrido, trigger: iris, start: "top 98%", end: "top -5%" } });
      const cortina = entrada("cortina");
      if (cortina) gsap.fromTo(cortina.querySelector("[data-capa]"), { clipPath: "inset(0% 0% 0% 100%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none", scrollTrigger: { ...barrido, trigger: cortina } });
      const domo = entrada("domo");
      if (domo) gsap.fromTo(domo, { scaleX: 0.88, transformOrigin: "50% 100%" }, { scaleX: 1, ease: "none", scrollTrigger: { ...barrido, trigger: domo, end: "top 40%" } });
      const persianas = entrada("persianas");
      if (persianas) {
        gsap.fromTo(persianas.querySelectorAll("[data-persiana]"), { scaleY: 0 }, { scaleY: 1, ease: "none", stagger: { each: 0.07, from: "random" }, scrollTrigger: { ...barrido, trigger: persianas, end: "top 15%" } });
      }

      // Antes y con Kora: la nota cae, se tacha, la flecha se dibuja y lo de Kora entra con su check
      todos("[data-par]").forEach((par) => {
        const q = (sel: string) => par.querySelector(sel);
        gsap
          .timeline({ scrollTrigger: { trigger: par, start: "top 82%", once: true } })
          .from(q("[data-nota]"), { autoAlpha: 0, y: 44, rotate: -7, duration: 0.7, ease: "back.out(1.4)" })
          .fromTo(q("[data-tacha]"), { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: "power3.inOut" }, ">+0.25")
          .to(q("[data-nota]"), { opacity: 0.72, duration: 0.4 }, "<0.3")
          .fromTo(q("[data-flecha]"), { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5, ease: "power2.out" }, "<")
          .from(q("[data-ok]"), { autoAlpha: 0, x: -32, duration: 0.6, ease: "power3.out" }, "<0.1")
          .from(q("[data-check]"), { scale: 0, rotate: -90, duration: 0.6, ease: "back.out(3)" }, "<0.2");
      });

      // Quién la hace: el sello gira sin parar, entra con un giro y las etiquetas saltan una a una
      todos("[data-giro]").forEach((el) => gsap.to(el, { rotation: 360, duration: 22, ease: "none", repeat: -1 }));
      gsap.from("[data-sello]", { scale: 0, rotate: -70, autoAlpha: 0, duration: 1.1, ease: "back.out(1.7)", scrollTrigger: { trigger: "[data-panel]", start: "top 80%", once: true } });
      gsap.from(todos("[data-pop]"), { scale: 0, autoAlpha: 0, duration: 0.5, stagger: 0.12, ease: "back.out(3)", scrollTrigger: { trigger: "[data-panel]", start: "top 70%", once: true } });

      // El cierre: las letras saltan al entrar y esquivan el cursor, un foco sigue al mouse, el papel se inclina y los productos se agarran
      const cierre = document.querySelector<HTMLElement>("[data-cierre]");
      if (cierre) {
        const letras = todos("[data-letras] .lt");
        gsap.from(letras, { yPercent: 130, rotate: () => gsap.utils.random(-28, 28), autoAlpha: 0, duration: 1.1, ease: "back.out(2.2)", stagger: 0.035, scrollTrigger: { trigger: cierre, start: "top 45%", once: true } });
        gsap.from(todos("[data-foco]"), { autoAlpha: 0, duration: 1, ease: "power2.out", scrollTrigger: { trigger: cierre, start: "top 35%", once: true } });
        gsap.from("[data-ticket-in]", { y: 120, rotate: 7, autoAlpha: 0, duration: 1.2, ease: "power4.out", scrollTrigger: { trigger: cierre, start: "top 40%", once: true } });

        if (puntero) {
          const foco = { x: 72, y: 38 };
          const pintar = () => {
            cierre.style.setProperty("--mx", `${foco.x}%`);
            cierre.style.setProperty("--my", `${foco.y}%`);
          };
          const rect = { c: cierre.getBoundingClientRect() };
          let rects: { el: HTMLElement; cx: number; cy: number; x: (v: number) => void; y: (v: number) => void; r: (v: number) => void }[] = [];
          const medir = () => {
            rect.c = cierre.getBoundingClientRect();
            rects = letras.map((el) => {
              const prev = { x: Number(gsap.getProperty(el, "x")), y: Number(gsap.getProperty(el, "y")) };
              const r = el.getBoundingClientRect();
              return {
                el,
                cx: r.left + r.width / 2 - prev.x,
                cy: r.top + r.height / 2 - prev.y,
                x: gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" }),
                y: gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" }),
                r: gsap.quickTo(el, "rotation", { duration: 0.6, ease: "power3.out" }),
              };
            });
          };
          const mover = (ev: PointerEvent) => {
            const c = cierre.getBoundingClientRect();
            if (ev.clientY < c.top - 80 || ev.clientY > c.bottom + 80) return;
            gsap.to(foco, { x: ((ev.clientX - c.left) / c.width) * 100, y: ((ev.clientY - c.top) / c.height) * 100, duration: 0.5, ease: "power3.out", onUpdate: pintar });
            medir();
            const RADIO = 150;
            rects.forEach(({ cx, cy, x, y, r }) => {
              const dx = cx - ev.clientX;
              const dy = cy - ev.clientY;
              const d = Math.hypot(dx, dy);
              if (d < RADIO && d > 0) {
                const f = (RADIO - d) / RADIO;
                x((dx / d) * f * 46);
                y((dy / d) * f * 46);
                r((dx / d) * f * 22);
              } else {
                x(0);
                y(0);
                r(0);
              }
            });
          };
          window.addEventListener("pointermove", mover);
          arrastrables.push({ kill: () => window.removeEventListener("pointermove", mover) });

          // El papel se inclina hacia el cursor mientras está encima
          const ticket = cierre.querySelector<HTMLElement>("[data-ticket]");
          const interno = cierre.querySelector<HTMLElement>("[data-ticket-in]");
          if (ticket && interno) {
            const rx = gsap.quickTo(interno, "rotationX", { duration: 0.7, ease: "power3.out" });
            const ry = gsap.quickTo(interno, "rotationY", { duration: 0.7, ease: "power3.out" });
            const inclinar = (ev: PointerEvent) => {
              const r = ticket.getBoundingClientRect();
              ry(((ev.clientX - r.left) / r.width - 0.5) * 8);
              rx(-((ev.clientY - r.top) / r.height - 0.5) * 6);
            };
            const soltar = () => {
              rx(0);
              ry(0);
            };
            ticket.addEventListener("pointermove", inclinar);
            ticket.addEventListener("pointerleave", soltar);
            arrastrables.push({ kill: () => (ticket.removeEventListener("pointermove", inclinar), ticket.removeEventListener("pointerleave", soltar)) });
          }
        }
      }

      // Qué más hace (escritorio): el escenario cambia de miniatura según la función que pasa por el centro
      if (desktop) {
        const items = todos("[data-func]");
        const minis = todos("[data-mini]");
        gsap.set(minis, { autoAlpha: 0 });
        gsap.set(items, { opacity: 0.3 });
        let actual = -1;
        const activar = (i: number) => {
          if (i === actual) return;
          const previa = actual;
          actual = i;
          items.forEach((it, k) => gsap.to(it, { opacity: k === i ? 1 : 0.3, duration: 0.4 }));
          if (previa >= 0) gsap.to(minis[previa], { autoAlpha: 0, y: -26, scale: 0.96, duration: 0.4, ease: "power2.in", overwrite: true });
          const demora = previa >= 0 ? 0.2 : 0;
          gsap.fromTo(minis[i], { autoAlpha: 0, y: 40, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: "power3.out", delay: demora, overwrite: true });
          gsap.fromTo(minis[i].querySelectorAll("[data-mini-in]"), { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.08, ease: "power3.out", delay: demora + 0.2 });
          gsap.fromTo(minis[i].querySelectorAll("[data-mini-fill]"), { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.1, ease: "power3.out", delay: demora + 0.5 });
        };
        items.forEach((it, i) => ScrollTrigger.create({ trigger: it, start: i === 0 ? "top 85%" : "top 50%", end: "bottom 50%", onToggle: (self) => self.isActive && activar(i) }));
      }

      // Cada pantalla del teléfono tiene su animación; en escritorio solo las del teléfono fijo, en celular las de cada capítulo
      const raices = todos("[data-tipo]").filter((r) => r.offsetParent !== null);
      const lineas = raices.map((raiz, i) => {
        const cap = raiz.closest("[data-cap]") ?? raiz.closest("[data-pantalla]");
        const indice = desktop ? Number(raiz.closest("[data-pantalla]")?.getAttribute("data-pantalla") ?? i) : capitulos.indexOf(cap as HTMLElement);
        const tl = PANTALLAS[raiz.dataset.tipo ?? ""](raiz, indice === 0 ? 0.9 : 0.1);
        tl.progress(0);
        return { raiz, tl, indice };
      });
      const reproducir = (indice: number) => lineas.filter((l) => l.indice === indice).forEach((l) => l.tl.restart());

      if (!desktop) {
        lineas.forEach(({ raiz, tl }) => ScrollTrigger.create({ trigger: raiz, start: "top 78%", onEnter: () => tl.restart(), onEnterBack: () => tl.restart() }));
        return () => lineas.forEach((l) => l.tl.kill());
      }

      // Escritorio: el color inunda desde el teléfono y la pantalla cambia, todo atado al scroll
      gsap.set('[data-sat]:not([data-sat="0"])', { autoAlpha: 0 });
      capitulos.forEach((cap, i) => {
        if (i === 0) return;
        const tl = gsap.timeline({ scrollTrigger: { trigger: cap, start: "top 80%", end: "top 20%", scrub: 0.6 } });
        tl.fromTo(`[data-fondo="${i}"]`, { clipPath: `circle(0% at ${CENTRO})` }, { clipPath: `circle(150% at ${CENTRO})`, ease: "none" }, 0)
          .fromTo(`[data-pantalla="${i}"]`, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0.1)
          .to("[data-telefono]", { rotate: GIROS[i] ?? 0, ease: "none" }, 0)
          .to(`[data-sat="${i - 1}"]`, { autoAlpha: 0, y: -18, ease: "none" }, 0)
          .fromTo(`[data-sat="${i}"]`, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, ease: "none" }, 0.55)
          .fromTo(cap.querySelectorAll("[data-rev]"), { autoAlpha: 0, y: 48 }, { autoAlpha: 1, y: 0, stagger: 0.12, ease: "none" }, 0.2);
      });

      // Qué capítulo está a la vista: dispara la animación de su pantalla y estira su puntito del riel
      const puntos = todos("[data-progreso]");
      capitulos.forEach((cap, i) => {
        ScrollTrigger.create({
          trigger: cap,
          start: "top 55%",
          end: "bottom 55%",
          onToggle: (self) => {
            gsap.to(puntos[i], { width: self.isActive ? 30 : 6, opacity: self.isActive ? 1 : 0.4, duration: 0.45, ease: "power3.out" });
            if (self.isActive) reproducir(i);
          },
        });
      });

      // Los avisos del costado flotan despacito
      gsap.to(todos("[data-flota]"), { y: -8, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1, stagger: { each: 0.5, from: "random" } });

      // El teléfono se inclina hacia el puntero y el brillo del vidrio lo sigue
      const limpiezas: (() => void)[] = [];
      const inclina = document.querySelector<HTMLElement>("[data-inclina]");
      if (puntero && inclina) {
        const giroY = gsap.quickTo(inclina, "rotationY", { duration: 0.9, ease: "power3.out" });
        const giroX = gsap.quickTo(inclina, "rotationX", { duration: 0.9, ease: "power3.out" });
        const brillo = { x: 28, y: 6 };
        const pintar = () => {
          inclina.style.setProperty("--gx", `${brillo.x}%`);
          inclina.style.setProperty("--gy", `${brillo.y}%`);
        };
        const mover = (ev: PointerEvent) => {
          const nx = ev.clientX / window.innerWidth - 0.5;
          const ny = ev.clientY / window.innerHeight - 0.5;
          giroY(nx * 9);
          giroX(-ny * 6);
          gsap.to(brillo, { x: 50 + nx * 90, y: 30 + ny * 90, duration: 0.7, ease: "power3.out", onUpdate: pintar });
        };
        window.addEventListener("pointermove", mover);
        limpiezas.push(() => window.removeEventListener("pointermove", mover));
      }

      return () => {
        lineas.forEach((l) => l.tl.kill());
        limpiezas.forEach((l) => l());
      };
    });

    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener("load", recalcular);
    return () => {
      window.removeEventListener("load", recalcular);
      mm.revert();
      arrastrables.forEach((a) => a.kill());
      gsap.ticker.remove(tic);
      lenis.destroy();
    };
  }, []);

  return null;
}
