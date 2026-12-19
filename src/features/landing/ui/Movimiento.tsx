"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { armarEscenas, entradaPortada } from "./movimientoEscenas";

/**
 * El movimiento de toda la portada. No pinta nada: lee los `data-*` del HTML y los anima. Las tres escenas de arriba viven en
 * movimientoEscenas.ts; acá van el scroll suave y lo de las demás secciones. Con "menos movimiento" no hace nada y la página queda estática y completa.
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
      // El titular de la portada entra al cargar, en cualquier tamaño
      entradaPortada();

      // Todo lo que aparece suavemente al llegar
      todos("[data-rev]").forEach((el) => {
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

      // Escritorio: las tres escenas de arriba, fijas y atadas al scroll
      if (desktop) armarEscenas();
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
