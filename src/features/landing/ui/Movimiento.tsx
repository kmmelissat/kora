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

/** La ganancia cuenta desde cero y las barras suben, una vez, cuando la pantalla se ve. */
function contar(el: HTMLElement) {
  const total = Number(el.dataset.cuenta);
  const barras = el.parentElement?.parentElement?.querySelectorAll("[data-barra]") ?? [];
  const progreso = { v: 0 };
  gsap.to(barras, { scaleY: 1, duration: 0.8, stagger: 0.07, ease: "power3.out" });
  gsap.to(progreso, {
    v: 1,
    duration: 1.6,
    ease: "power2.out",
    onUpdate: () => {
      el.textContent = formatearDolaresSueltos(aDolares(gananciaEnElConteo(total, progreso.v)));
    },
  });
}

/**
 * El movimiento de toda la portada. No pinta nada: lee los `data-*` del HTML (data-cap, data-fondo, data-pantalla,
 * data-sat, data-rev, data-linea, data-cuenta) y los anima. Con "menos movimiento" no hace nada y la página queda estática
 * y completa (cada capítulo con su fondo y su teléfono).
 */
export function Movimiento() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    ScrollTrigger.config({ ignoreMobileResize: true });

    const lenis = new Lenis({ lerp: 0.1, anchors: { offset: -72 } });
    lenis.on("scroll", ScrollTrigger.update);
    const tic = (tiempo: number) => lenis.raf(tiempo * 1000);
    gsap.ticker.add(tic);
    gsap.ticker.lagSmoothing(0);

    const mm = gsap.matchMedia();
    mm.add({ motion: "(prefers-reduced-motion: no-preference)", desktop: "(min-width: 1024px)" }, (contexto) => {
      const { motion, desktop } = contexto.conditions as { motion: boolean; desktop: boolean };
      if (!motion) return;

      const todos = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel);
      const capitulos = todos("[data-cap]");

      // El primer capítulo entra al cargar
      gsap.from(capitulos[0].querySelectorAll("[data-rev]"), { autoAlpha: 0, y: 36, duration: 1, stagger: 0.12, ease: "power3.out", delay: 0.1 });
      if (desktop) gsap.from("[data-telefono]", { autoAlpha: 0, y: 70, duration: 1.2, ease: "power3.out", delay: 0.25 });

      // Todo lo que aparece suavemente al llegar (menos lo del primer capítulo y, en escritorio, lo de la historia)
      todos("[data-rev]").forEach((el) => {
        const cap = el.closest("[data-cap]");
        if (cap === capitulos[0]) return;
        if (cap && desktop) return;
        gsap.from(el, { autoAlpha: 0, y: 32, duration: 0.9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });

      // La línea de tiempo de "quién la hace" se dibuja al bajar
      todos("[data-linea]").forEach((el) => {
        gsap.fromTo(el, { scaleX: 0 }, { scaleX: 1, ease: "none", scrollTrigger: { trigger: el, start: "top 80%", end: "top 40%", scrub: 0.6 } });
      });

      // La ganancia: las barras parten de cero y el número cuenta
      const cuentas = todos("[data-cuenta]").filter((el) => el.offsetParent !== null || desktop);
      cuentas.forEach((el) => {
        const barras = el.parentElement?.parentElement?.querySelectorAll("[data-barra]") ?? [];
        gsap.set(barras, { scaleY: 0 });
        el.textContent = formatearDolaresSueltos(0);
      });

      if (!desktop) {
        cuentas.forEach((el) => ScrollTrigger.create({ trigger: el, start: "top 85%", once: true, onEnter: () => contar(el) }));
        return;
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
      const ultima = capitulos.length - 1;
      const cuentaStage = cuentas[0];
      if (cuentaStage) ScrollTrigger.create({ trigger: capitulos[ultima], start: "top 50%", once: true, onEnter: () => contar(cuentaStage) });
    });

    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener("load", recalcular);
    return () => {
      window.removeEventListener("load", recalcular);
      mm.revert();
      gsap.ticker.remove(tic);
      lenis.destroy();
    };
  }, []);

  return null;
}
