"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/**
 * El movimiento sobre lo que llega armado del servidor. Sin JS, o con "menos movimiento", todo se ve en su estado final:
 * nada se esconde desde CSS; solo GSAP esconde lo que después muestra.
 */
export function Movimiento({ children }: { children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(raiz);
      const todos = (s: string) => Array.from(raiz.current!.querySelectorAll<HTMLElement>(s));

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // Los títulos suben línea por línea
        todos("[data-titulo]").forEach((titulo) => {
          SplitText.create(titulo, {
            type: "lines",
            mask: "lines",
            linesClass: "ln-linea",
            autoSplit: true,
            onSplit: (s) =>
              gsap.from(s.lines, { yPercent: 110, duration: 0.8, stagger: 0.09, ease: "power3.out", scrollTrigger: { trigger: titulo, start: "top 90%", once: true } }),
          });
        });
        // El chat se escribe mientras se baja
        todos("[data-globo]").forEach((globo) => {
          gsap.from(globo, { y: 30, scale: 0.85, autoAlpha: 0, duration: 0.45, ease: "power3.out", scrollTrigger: { trigger: globo, start: "top 82%", toggleActions: "play none none reverse" } });
        });

        // Los precios suben contando hasta su monto
        todos("[data-precio]").forEach((el) => {
          const final = el.dataset.precio!;
          const n = parseFloat(final.replace(/[^0-9.]/g, ""));
          const decimales = final.includes(".") ? 2 : 0;
          const cuenta = { v: 0 };
          gsap.to(cuenta, { v: n, duration: 1.4, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 85%", once: true }, onUpdate: () => (el.textContent = `$${cuenta.v.toFixed(decimales)}`), onComplete: () => (el.textContent = final) });
        });

        ScrollTrigger.batch("[data-sube]", { start: "top 90%", once: true, onEnter: (grupo) => gsap.from(grupo, { y: 60, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" }) });

        // Las secciones oscuras se abren como una máscara al llegar
        todos("[data-onda]").forEach((sec) => {
          gsap.fromTo(sec, { clipPath: "inset(0% 6% 0% 6% round 4rem)" }, { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: { trigger: sec, start: "top 92%", end: "top 25%", scrub: true } });
        });

        // Las fichas de "Y además" caen con un giro, una tras otra
        ScrollTrigger.batch("[data-ficha]", {
          start: "top 90%",
          once: true,
          onEnter: (grupo) => gsap.from(grupo, { y: 90, scale: 0.7, rotate: () => gsap.utils.random(-12, 12), autoAlpha: 0, stagger: 0.09, duration: 0.9, ease: "back.out(1.5)" }),
        });
        // El cierre vuelve al mosaico del inicio
        todos("[data-fichas]").forEach((fila) => {
          gsap.from(Array.from(fila.children), { scale: 0, rotate: () => gsap.utils.random(-45, 45), duration: 0.8, ease: "back.out(2)", stagger: { each: 0.05, from: "random" }, scrollTrigger: { trigger: fila, start: "top 88%", once: true } });
        });

      });

    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className="overflow-x-clip bg-background text-foreground">
      {children}
    </div>
  );
}
