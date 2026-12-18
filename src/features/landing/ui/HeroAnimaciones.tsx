"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useEffect, useRef, type ReactNode } from "react";

gsap.registerPlugin(useGSAP);

/** Movimiento del hero sobre lo que llega armado del servidor. Sin JS o con "menos movimiento" se ve el estado final. */
export function HeroAnimaciones({ className, barra: menu, children }: { className: string; barra: ReactNode; children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  // Arriba la barra es parte de la página; al bajar se junta en una burbuja flotante.
  useEffect(() => {
    const barra = raiz.current!.querySelector<HTMLElement>('[data-anim="nav"]')!;
    const revisar = () => {
      const flota = window.scrollY > 24;
      if (flota === barra.hasAttribute("data-flota")) return;
      barra.toggleAttribute("data-flota", flota);
      // El rebote de burbuja
      if (window.matchMedia("(prefers-reduced-motion: no-preference)").matches) gsap.fromTo(barra, { scaleX: 0.94, scaleY: 1.1 }, { scaleX: 1, scaleY: 1, duration: 0.9, ease: "elastic.out(1.1, 0.4)", overwrite: true, clearProps: "transform" });
    };
    revisar();
    window.addEventListener("scroll", revisar, { passive: true });
    return () => window.removeEventListener("scroll", revisar);
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(raiz);
      const a = (nombre: string) => `[data-anim="${nombre}"]`;

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const monto = raiz.current!.querySelector<HTMLElement>(a("monto"))!;
        const final = Number(monto.dataset.monto);
        const cuenta = { v: 0 };
        const pintar = () => {
          // eslint-disable-next-line kora/montos-en-dominio -- cuadro de una animación de conteo, no es una cuenta
          monto.textContent = String(Math.round(cuenta.v));
        };
        pintar();

        const nodo = (nombre: string) => raiz.current!.querySelector<HTMLElement>(a(nombre))!;
        const escritorio = window.matchMedia("(min-width: 1024px)").matches;
        // El centro de una pieza, medido dentro de la escena (de ahí salen y ahí llegan las monedas).
        const centro = (nombre: string, eje: "x" | "y") => {
          const caja = nodo(nombre).getBoundingClientRect();
          const base = nodo("escena").getBoundingClientRect();
          return eje === "x" ? caja.left - base.left + caja.width / 2 - 20 : caja.top - base.top + caja.height / 2 - 20;
        };

        // La historia que se repite: preguntan, respondés, compran, el dinero vuela al recibo, se ve cuánto ganaste y sale el envío.
        const venta = gsap.timeline({ paused: true, repeat: -1, repeatDelay: 2, repeatRefresh: true });
        venta.timeScale(1.6);
        venta
          .fromTo(a("burbuja"), { autoAlpha: 0, scale: 0.4, y: 16 }, { autoAlpha: 1, scale: 1, y: 0, stagger: 0.7, duration: 0.45, ease: "back.out(2.5)", immediateRender: false })
          .fromTo(a("aviso"), { autoAlpha: 0, y: 60, scale: 0.6 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: "back.out(2)" }, "+=.3")
          .set(cuenta, { v: 0, onComplete: pintar }, "<");
        venta.addLabel("vuelo", "+=.3");
        if (escritorio) {
          const VUELO = 0.95;
          const sin = { immediateRender: false };
          raiz.current!.querySelectorAll<HTMLElement>(a("moneda")).forEach((moneda, i) => {
            const cara = moneda.querySelector(a("cara"));
            const sale = `vuelo+=${i * 0.1}`;
            const cae = `vuelo+=${i * 0.1 + VUELO}`;
            // Cada una cae en un punto y sube a una altura distinta, para que no vayan en fila.
            const desvio = () => gsap.utils.random(-36, 36);
            const cima = () => Math.min(centro("moneda-origen", "y"), centro("moneda-destino", "y")) - gsap.utils.random(40, 170);
            venta
              // De lado avanza parejo y de alto frena al subir y acelera al caer: así se ve una parábola.
              .fromTo(moneda, { x: () => centro("moneda-origen", "x") }, { x: () => centro("moneda-destino", "x") + desvio(), duration: VUELO, ease: "none", ...sin }, sale)
              .fromTo(moneda, { y: () => centro("moneda-origen", "y") }, { y: cima, duration: VUELO * 0.5, ease: "power2.out", ...sin }, sale)
              .to(moneda, { y: () => centro("moneda-destino", "y"), duration: VUELO * 0.5, ease: "power2.in" }, `vuelo+=${i * 0.1 + VUELO * 0.5}`)
              .fromTo(moneda, { autoAlpha: 1, scale: 0 }, { scale: () => gsap.utils.random(0.85, 1.25), duration: 0.3, ease: "back.out(3)", ...sin }, sale)
              .fromTo(cara, { scaleX: 1, rotation: () => gsap.utils.random(-25, 25) }, { scaleX: 0.15, rotation: 0, duration: VUELO / 6, repeat: 5, yoyo: true, ease: "sine.inOut", ...sin }, sale)
              // Al caer se hunde en el total y este responde con un golpecito.
              .to(moneda, { scale: 0.2, autoAlpha: 0, duration: 0.15, ease: "power1.in" }, cae)
              .fromTo(a("moneda-destino"), { scale: 1 }, { scale: 1.06, duration: 0.07, repeat: 1, yoyo: true, ...sin }, cae);
          });
        }
        // El total empieza a contar cuando cae la primera moneda.
        venta
          .fromTo(a("renglon"), { autoAlpha: 0, x: -16 }, { autoAlpha: 1, x: 0, duration: 0.35, stagger: 0.3, immediateRender: false }, "vuelo")
          .fromTo(cuenta, { v: 0 }, { v: final, duration: 0.7, ease: "power1.out", onUpdate: pintar, immediateRender: false }, escritorio ? "vuelo+=.95" : ">")
          .fromTo(a("escaner"), { autoAlpha: 0.9, attr: { x: 0 } }, { attr: { x: 245 }, duration: 0.9, ease: "power1.inOut", immediateRender: false }, "+=.4")
          .set(a("escaner"), { autoAlpha: 0 })
          .fromTo(a("check"), { scale: 0, rotation: -90 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(3)", immediateRender: false })
          .fromTo(a("trazo"), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, ease: "power2.out", immediateRender: false }, "-=.2")
          .to(a("aviso"), { autoAlpha: 0, y: -40, duration: 0.4, ease: "power2.in" }, "+=1.2");

        // Se arma el mosaico y arranca la historia.
        gsap.set([a("burbuja"), a("aviso"), a("renglon")], { autoAlpha: 0 });
        gsap
          .timeline({ onComplete: () => void venta.play() })
          .timeScale(1.6)
          .from(a("pieza"), { autoAlpha: 0, y: 60, scale: 0.8, rotation: () => gsap.utils.random(-8, 8), stagger: 0.08, duration: 0.7, ease: "back.out(1.6)" })
          .from(a("linea"), { yPercent: 130, stagger: 0.12, duration: 0.8, ease: "power4.out" }, 0.15)
          .from(a("foto"), { autoAlpha: 0, y: 120, duration: 0.8, ease: "back.out(1.4)" }, 0.25);

        // Lo que no para de moverse.
        gsap.to(a("flecha"), { x: 5, y: -5, duration: 0.7, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(a("kori"), { rotation: 5, y: -6, transformOrigin: "50% 90%", duration: 1.1, repeat: -1, yoyo: true, ease: "sine.inOut" });
        gsap.to(a("luz"), { x: "random(-120, 120)", y: "random(-90, 90)", scale: "random(0.85, 1.25)", duration: 4, repeat: -1, repeatRefresh: true, ease: "sine.inOut" });

        return () => {
          monto.textContent = String(final);
        };
      });

      // Cada tarjeta se inclina hacia el mouse.
      mm.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
        const limpiar = Array.from(raiz.current!.querySelectorAll<HTMLElement>(a("pieza"))).map((el) => {
          const ir = (rotationX: number, rotationY: number, scale: number) =>
            gsap.to(el, { rotationX, rotationY, scale, transformPerspective: 900, duration: 0.4, ease: "power3", overwrite: "auto" });
          const mover = (e: PointerEvent) => {
            const c = el.getBoundingClientRect();
            ir((0.5 - (e.clientY - c.top) / c.height) * 10, ((e.clientX - c.left) / c.width - 0.5) * 10, 1.025);
          };
          const salir = () => ir(0, 0, 1);
          el.addEventListener("pointermove", mover);
          el.addEventListener("pointerleave", salir);
          return () => {
            el.removeEventListener("pointermove", mover);
            el.removeEventListener("pointerleave", salir);
          };
        });
        return () => limpiar.forEach((f) => f());
      });
    },
    { scope: raiz },
  );

  return (
    // La barra va fuera de la sección: el hero se queda fijo al bajar y la taparía lo que viene encima.
    <div ref={raiz} className="contents">
      {menu}
      <section className={className}>{children}</section>
    </div>
  );
}
