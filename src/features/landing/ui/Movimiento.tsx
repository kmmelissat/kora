"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { useEffect } from "react";
import { barraSeVuelveTarjeta, fondoDeOlas } from "./movimientoCierre";
import { armarEscenario, entradaHero, fraseAlBajar } from "./movimientoEscenario";

/**
 * El movimiento de toda la portada. No pinta nada: lee los `data-*` del HTML y los anima. Las escenas de arriba viven en
 * movimientoEscenario.ts; aquí van el scroll suave y lo de las demás secciones. Con "menos movimiento" no hace nada y la página queda estática y completa.
 */
export function Movimiento() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const arrastrables: { kill: () => void }[] = [];
    ScrollTrigger.config({ ignoreMobileResize: true });

    // Al recargar, el navegador devuelve el scroll de antes sobre una página que aún no tiene los bloques fijos armados y cae a media portada: se abre siempre arriba (salvo con #ancla)
    const restauracion = window.history.scrollRestoration;
    if (!window.location.hash) {
      window.history.scrollRestoration = "manual";
      window.scrollTo(0, 0);
    }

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
      // El titular de la portada entra al cargar, en cualquier tamaño, y la frase se oscurece al bajar
      entradaHero();
      const soltarFrase = fraseAlBajar();

      // Todo lo que aparece suavemente al llegar
      todos("[data-rev]").forEach((el) => {
        gsap.from(el, { autoAlpha: 0, y: 32, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: el.closest("[data-entrada]") ? "top 66%" : "top 88%", once: true } });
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

      // El cierre: las letras saltan al entrar y esquivan el cursor, un foco sigue al mouse, el papel se inclina y los productos se agarran
      const cierre = document.querySelector<HTMLElement>("[data-cierre]");
      if (cierre) {
        const letras = todos("[data-letras] .lt");
        // El fondo de olas aparece al bajar y se agita cerca del cursor; en escritorio, además, la barra de arriba crece hasta ser la
        // tarjeta de la lista de espera (y es ahí donde entran sus letras y sus partes), en escritorio y en celular.
        const mosaico = fondoDeOlas(cierre, !desktop);
        arrastrables.push({ kill: mosaico.kill });
        barraSeVuelveTarjeta(cierre, mosaico.progreso);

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

      // La mancha de tinta de los botones nace por donde entra (y se va por donde sale) el cursor
      if (puntero) {
        const SEL = ".bx-p, .esc-cta,[data-cierre] form button[type='submit']";
        const marcar = (ev: PointerEvent) => {
          const boton = (ev.target as Element | null)?.closest<HTMLElement>(SEL);
          if (!boton) return;
          const r = boton.getBoundingClientRect();
          boton.style.setProperty("--mx", `${ev.clientX - r.left}px`);
          boton.style.setProperty("--my", `${ev.clientY - r.top}px`);
        };
        document.addEventListener("pointerover", marcar);
        document.addEventListener("pointerout", marcar);
        arrastrables.push({ kill: () => (document.removeEventListener("pointerover", marcar), document.removeEventListener("pointerout", marcar)) });
      }

      // Los botones con `data-iman` se acercan un poco al cursor, como imantados
      if (puntero) {
        todos("[data-iman]").forEach((boton) => {
          const x = gsap.quickTo(boton, "x", { duration: 0.5, ease: "power3.out" });
          const y = gsap.quickTo(boton, "y", { duration: 0.5, ease: "power3.out" });
          const mover = (ev: PointerEvent) => {
            const r = boton.getBoundingClientRect();
            x((ev.clientX - (r.left + r.width / 2)) * 0.22);
            y((ev.clientY - (r.top + r.height / 2)) * 0.3);
          };
          const soltar = () => (x(0), y(0));
          boton.addEventListener("pointermove", mover);
          boton.addEventListener("pointerleave", soltar);
          arrastrables.push({ kill: () => (boton.removeEventListener("pointermove", mover), boton.removeEventListener("pointerleave", soltar)) });
        });
      }

      // Escritorio: el escenario de la portada, fijo y atado al scroll
      const soltarEscenario = desktop ? armarEscenario(lenis) : undefined;
      // Celular: las tarjetas del problema entran en cascada y el teléfono se recorre solo, hasta que lo tocas
      const soltarCelular = !desktop ? movimientoCelular() : undefined;
      return () => {
        soltarCelular?.();
        soltarEscenario?.();
        soltarFrase?.();
      };
    });

    // El escenario ya está anclado (o no aplica en esta pantalla): "Y además" puede mostrarse
    document.querySelector("[data-pendiente]")?.removeAttribute("data-pendiente");

    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener("load", recalcular);
    return () => {
      window.removeEventListener("load", recalcular);
      window.history.scrollRestoration = restauracion;
      mm.revert();
      arrastrables.forEach((a) => a.kill());
      gsap.ticker.remove(tic);
      lenis.destroy();
    };
  }, []);

  return null;
}

/** Movimiento de la portada en celular: dos escenas fijas (el problema y el teléfono) que avanzan con el scroll. Devuelve cómo soltarlas. */
function movimientoCelular() {
  const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
  const ctx = gsap.context(() => {
    // 1) El problema: cada tarjeta entra, se queda un momento como "antes", gira a lo que hace Kora y sale
    const cartas = q('[data-mv="c"]');
    if (cartas.length) {
      const tl = gsap.timeline({ defaults: { ease: "power2.inOut" }, scrollTrigger: { trigger: ".mv-prob", start: "top top", end: `+=${cartas.length * 110}%`, pin: true, scrub: 0.6 } });
      cartas.forEach((carta, i) => {
        const giro = carta.querySelector(".esc-giro");
        tl.fromTo(carta, { autoAlpha: 0, y: 70, scale: 0.94 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5 });
        tl.to({}, { duration: 0.5 });
        tl.to(giro, { rotationY: 180, duration: 0.7 });
        tl.to({}, { duration: 0.6 });
        if (i < cartas.length - 1) tl.to(carta, { autoAlpha: 0, y: -70, scale: 0.94, duration: 0.5 });
      });
    }

    // 2) El teléfono: queda fijo; la tienda baja, pasa al pedido, baja, pasa a las cuentas, y la frase de arriba cambia con cada una
    const cuerpo = document.querySelector<HTMLElement>(".esc-body");
    const pantallas = q(".esc-scr");
    const frases = q('[data-mv="cap"]');
    if (cuerpo && pantallas.length && frases.length) {
      gsap.set(frases, { autoAlpha: 0, y: 14 });
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: ".esc-dark", start: "top top", end: "+=320%", pin: true, scrub: 0.6, invalidateOnRefresh: true } });
      pantallas.forEach((pantalla, i) => {
        tl.to(frases[i], { autoAlpha: 1, y: 0, duration: 0.4, ease: "power2.out" });
        tl.to(pantalla, { scrollTop: () => Math.max(0, pantalla.scrollHeight - pantalla.clientHeight - 80), duration: 1.6, ease: "power1.inOut" });
        if (i < pantallas.length - 1) {
          tl.to(frases[i], { autoAlpha: 0, y: -14, duration: 0.35, ease: "power2.in" });
          tl.to(cuerpo, { scrollLeft: () => (i + 1) * cuerpo.clientWidth, duration: 0.8, ease: "power2.inOut" }, "<");
        }
      });
    }
  });
  return () => ctx.revert();
}
