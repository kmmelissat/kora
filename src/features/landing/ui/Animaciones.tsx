"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { useRef, type ReactNode } from "react";
import { armarCamino } from "./camino";
import { armarHilo } from "./hilo";
import { armarPuente } from "./puente";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

/** Envuelve la landing (que se arma en el servidor) y le pone el movimiento. Con "menos movimiento" no hace nada. */
export function Animaciones({ children }: { children: ReactNode }) {
  const raiz = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(raiz);
      mm.add({ mueve: "(prefers-reduced-motion: no-preference)", ancho: "(min-width: 1024px)" }, (ctx) => {
        const { mueve, ancho } = ctx.conditions!;
        if (!mueve) return;
        const todos = (s: string) => Array.from(raiz.current!.querySelectorAll<HTMLElement>(s));
        const uno = (s: string) => raiz.current!.querySelector<HTMLElement>(s)!;
        const limpiar: (() => void)[] = [];
        const alMover = (el: HTMLElement, mover: (e: PointerEvent) => void, salir?: () => void) => {
          el.onpointermove = mover;
          el.onpointerleave = salir ?? null;
          limpiar.push(() => {
            el.onpointermove = el.onpointerleave = null;
          });
        };

        // Scroll con inercia: Lenis avanza con el mismo reloj que GSAP. En táctil queda el scroll del sistema.
        const lenis = new Lenis();
        lenis.on("scroll", ScrollTrigger.update);
        const reloj = (s: number) => lenis.raf(s * 1000);
        gsap.ticker.add(reloj);
        gsap.ticker.lagSmoothing(0);
        limpiar.push(() => {
          gsap.ticker.remove(reloj);
          gsap.ticker.lagSmoothing(500, 33);
          lenis.destroy();
        });
        // Los enlaces a una sección bajan con la misma inercia. `destinos` corrige los que no empiezan arriba de la sección.
        const destinos: Record<string, () => number> = {};
        const ir = (e: MouseEvent) => {
          const hash = (e.target as Element).closest('a[href^="#"]')?.getAttribute("href");
          const destino = hash && hash.length > 1 ? (destinos[hash]?.() ?? document.querySelector<HTMLElement>(hash)) : null;
          if (destino === null) return;
          e.preventDefault();
          lenis.scrollTo(destino);
        };
        document.addEventListener("click", ir);
        limpiar.push(() => document.removeEventListener("click", ir));

        // El teléfono da una vuelta por paso y cambia de pantalla; el texto del paso activo lo abre el CSS con `data-paso`.
        const seccion = uno("#como");
        const vistas = todos(".vista");
        const tel = uno(".movil");
        limpiar.push(() => {
          delete seccion.dataset.paso;
        });
        seccion.dataset.paso = "0";
        // En escritorio se entra desde el hero (`puente.ts`); en pantallas angostas la sección llega como una tarjeta que se abre.
        const puente = ancho ? armarPuente(seccion) : null;
        const entrada = { p: 0 };
        const INTRO = puente ? 2.2 : 0;
        if (!puente) gsap.fromTo(seccion, { clipPath: "inset(0% 5% 0% 5% round 48px)" }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: seccion, start: "top bottom", end: "top top", scrub: true } });
        gsap.set(vistas.slice(1), { autoAlpha: 0 });
        gsap.set(tel, { rotationY: -24, rotationX: 6 });
        const como = gsap.timeline({ scrollTrigger: { trigger: seccion, start: "top top", end: puente ? "+=4200" : "+=3000", scrub: 0.2, pin: true, onRefresh: () => puente?.pintar(entrada.p) } });
        if (puente) como.to(entrada, { p: 1, duration: INTRO, ease: "none", onUpdate: () => puente.pintar(entrada.p) });
        como.fromTo(".escaner", { top: 0 }, { top: "98%", duration: 0.6, repeat: 1, yoyo: true });
        for (let i = 1; i < vistas.length; i++) {
          como
            .to(tel, { rotationY: i * 360 + (i % 2 ? 24 : -24), duration: 1, ease: "power2.inOut" }, `p${i}`)
            .to(vistas[i - 1], { autoAlpha: 0, duration: 0.2 }, `p${i}+=.3`)
            .fromTo(vistas[i], { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, `p${i}+=.5`)
            .to({}, { duration: 0.5 });
        }
        como.eventCallback("onUpdate", () => {
          // Cada paso va desde la mitad de su vuelta hasta la mitad de la siguiente.
          const cortes = [INTRO, ...vistas.slice(1).map((_, i) => como.labels[`p${i + 1}`] + 0.4), como.duration()];
          const paso = Math.max(0, cortes.findLastIndex((c, i) => i < vistas.length && como.time() >= c));
          seccion.dataset.paso = String(paso);
          seccion.style.setProperty("--avance", String(Math.max(0, (como.time() - cortes[paso]) / (cortes[paso + 1] - cortes[paso]))));
        });
        if (puente) {
          puente.pintar(0);
          // "Cómo funciona" lleva al final del paso desde el hero, no a su comienzo.
          destinos["#como"] = () => {
            const st = como.scrollTrigger!;
            return st.start + ((st.end - st.start) * INTRO) / como.duration() + 2;
          };
          limpiar.push(puente.limpiar);
        }

        // Números que cuentan.
        todos("[data-n]").forEach((el) => {
          const final = Number(el.dataset.n);
          const decimales = final % 1 ? 2 : 0;
          const cuenta = { v: 0 };
          gsap.to(cuenta, {
            v: final,
            duration: 0.7,
            scrollTrigger: { trigger: el, start: "top 95%" },
            onUpdate: () => {
              el.textContent = (el.dataset.signo ?? "") + cuenta.v.toLocaleString("en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales });
            },
          });
        });
        // Las cuentas: una venta a la que el scroll le resta el costo y el envío (corre sola al llegar, sin fijar la pantalla).
        const caja = uno("#cuentas");
        const frases = todos(".cv-frases p");
        const cifra = uno(".cv-gana b");
        const rotulo = uno(".cv-gana span");
        const debe = uno(".cv-debe strong");
        const abono = uno(".cv-debe span[data-antes]");
        const [debia, saldado, abonado, pagado] = [debe.dataset.antes!, debe.textContent, abono.dataset.antes!, abono.textContent];
        const gana = { v: 15 };
        gsap.set(frases, { autoAlpha: 0 });
        gsap.set(frases[0], { autoAlpha: 1 });
        gsap.set(".cv-costo, .cv-envio", { autoAlpha: 0 });
        gsap.set(".cv-card", { autoAlpha: 0, x: ancho ? 80 : 0, y: ancho ? 0 : 40 });
        const venta = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: ancho ? caja : ".cv-foto", start: "top 55%" },
          onUpdate: () => {
            const v = Math.round(gana.v);
            const listo = venta.progress() > 0.93;
            cifra.textContent = `$${v}`;
            rotulo.textContent = (v <= 5 ? cifra.dataset.ganaste : v < 15 ? cifra.dataset.quedan : cifra.dataset.vendiste)!;
            debe.textContent = listo ? saldado : debia;
            abono.textContent = listo ? pagado : abonado;
          },
        });
        const frase = (i: number) => venta.to(frases[i - 1], { autoAlpha: 0, y: -16, duration: 0.3 }, "+=.5").fromTo(frases[i], { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.3 });
        const resta = (etiqueta: string, v: number, giro: number) =>
          venta
            .fromTo(etiqueta, { autoAlpha: 0, scale: 2, y: -60 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: "back.out(1.6)" }, "<")
            .to(gana, { v, duration: 0.5 }, "<.3")
            .to(".cv-marco", { rotation: giro, duration: 0.15, yoyo: true, repeat: 1 }, "<");
        venta.from(".cv-venta", { scale: 0, duration: 0.6, ease: "back.out(2)" });
        venta.timeScale(1.5);
        frase(1);
        resta(".cv-costo", 7, -2);
        frase(2);
        resta(".cv-envio", 5, 2);
        frase(3);
        venta
          .to(".cv-etq", { autoAlpha: 0, scale: 0.4, y: 120, stagger: 0.05, duration: 0.5 }, "<")
          .to(".cv-gana", { scale: 1.14, duration: 0.25, yoyo: true, repeat: 1 }, ">-.2")
          .to(".cv-card", { autoAlpha: 1, x: 0, y: 0, stagger: 0.3, duration: 0.6 }, "+=.2")
          .fromTo(".cv-barra i", { width: "55%" }, { width: "100%", duration: 0.6 }, "+=.3")
          .fromTo(".cv-sello", { autoAlpha: 0, scale: 3 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: "power3.in" })
          .to({}, { duration: 0.6 });
        limpiar.push(() => {
          cifra.textContent = "$5";
          rotulo.textContent = cifra.dataset.ganaste!;
          debe.textContent = saldado;
          abono.textContent = pagado;
        });


        // Lo de abajo se mueve con el scroll: la palabra gigante corre y las piezas llegan a su lugar.
        const conScroll = (trigger: string, end = "top 35%") => ({ trigger, start: "top bottom", end, scrub: 0.3 });
        // Marketplace: se escribe la búsqueda, caen los productos, resalta el tuyo y se puede tocar.
        const buscado = uno(".me-buscar span");
        const busqueda = buscado.dataset.texto!;
        const teclas = { n: 0 };
        limpiar.push(() => void (buscado.textContent = busqueda));
        gsap
          .timeline({ scrollTrigger: { trigger: ".me-ventana", start: "top 70%" } })
          .from(".me-ventana", { y: 80, rotation: 4, autoAlpha: 0, duration: 0.6, ease: "power3.out" })
          .fromTo(teclas, { n: 0 }, { n: busqueda.length, duration: 0.7, ease: "none", onUpdate: () => void (buscado.textContent = busqueda.slice(0, Math.round(teclas.n))) }, "<.3")
          .from(".me-categorias li", { scale: 0, stagger: 0.06, duration: 0.3, ease: "back.out(2)" }, "<.2")
          .from(".me-productos figure", { y: 90, scale: 0.6, rotation: (i) => [-12, 8, -8, 12][i], autoAlpha: 0, stagger: 0.1, duration: 0.55, ease: "back.out(1.6)" })
          .to(".me-tuyo", { scale: 1.09, rotation: -3, duration: 0.45, ease: "back.out(3)" });

        // Los cuadritos arman la sección que viene: primero los de abajo, salteados.
        todos(".pixeles").forEach((franja) => {
          gsap.fromTo(
            franja.querySelectorAll("i"),
            { opacity: 0 },
            { opacity: 1, duration: 0.05, ease: "none", stagger: (_, el: HTMLElement) => (4 - Number(el.dataset.fila)) * 0.2 + gsap.utils.random(0, 0.45), scrollTrigger: { trigger: franja, start: "top bottom", end: "bottom 40%", scrub: true } },
          );
        });
        // El enredo: el hilo se desenreda con el scroll y, ya recto, entra el remate.
        const hilo = armarHilo(uno("#enredo"));
        limpiar.push(hilo.limpiar);
        const madeja = { p: 0 };
        hilo.pintar(0);
        gsap
          .timeline({ scrollTrigger: { trigger: "#enredo", start: "top 30%", end: "bottom bottom", scrub: 0.3, onRefresh: () => hilo.pintar(madeja.p) } })
          .to(madeja, { p: 1, duration: 3, ease: "none", onUpdate: () => hilo.pintar(madeja.p) })
          .from(".en-despues", { y: 40, autoAlpha: 0, duration: 0.5 }, 2.6)
          .to({}, { duration: 0.4 });
        // Lo que muestra cada tarjeta entra pieza por pieza.
        todos(".pi-carta").forEach((carta) => gsap.from(carta.querySelectorAll(".pi-pieza"), { y: 50, scale: 0.8, autoAlpha: 0, stagger: 0.12, duration: 0.5, ease: "back.out(1.8)", scrollTrigger: { trigger: carta, start: "top 70%" } }));
        // Las carpetas: llegan un poco ladeadas, se enderezan al archivarse y la de abajo se oscurece.
        const carpetas = todos(".pi-carpeta");
        carpetas.forEach((carpeta, i) => {
          const marca = carpeta.previousElementSibling!;
          gsap.fromTo(carpeta, { rotation: i % 2 ? 3 : -3 }, { rotation: 0, ease: "none", scrollTrigger: { trigger: marca, start: "top bottom", end: "top 40%", scrub: true } });
          const siguiente = carpetas[i + 1]?.previousElementSibling;
          if (siguiente) gsap.fromTo(carpeta, { filter: "brightness(1)" }, { filter: "brightness(.82)", ease: "none", scrollTrigger: { trigger: siguiente, start: "top 75%", end: "top 25%", scrub: true } });
        });
        // Cada fondo se mueve a su manera mientras su sección cruza la pantalla.
        const fondo = (sel: string, desde: gsap.TweenVars, hasta: gsap.TweenVars) =>
          todos(sel).forEach((el) => gsap.fromTo(el, desde, { ...hasta, ease: "none", scrollTrigger: { trigger: el.closest("section"), start: "top bottom", end: "bottom top", scrub: 0.3 } }));
        fondo(".deco-monedas i", { y: 160, rotation: -40 }, { y: -160, rotation: 40 });
        fondo(".deco-codigo i", { xPercent: 0 }, { xPercent: -30 });
        fondo(".deco-ondas i", { scale: 0.55 }, { scale: 1.25 });
        fondo(".deco-dudas i", { y: 120, rotation: -25 }, { y: -120, rotation: 25 });
        fondo(".deco-rayos i", { rotation: 0 }, { rotation: 90 });
        gsap.fromTo(".plan-card", { y: (i) => [160, 320, 240][i], rotation: (i) => [-9, 4, 10][i] }, { y: 0, rotation: 0, ease: "none", scrollTrigger: conScroll(".tres") });
        gsap.fromTo("#preguntas details", { x: (i) => 160 + i * 90, autoAlpha: 0 }, { x: 0, autoAlpha: 1, ease: "none", stagger: 0.05, scrollTrigger: conScroll("#preguntas", "top 30%") });
        // Títulos: suben línea por línea desde una máscara. `autoSplit` vuelve a partir si cambia la fuente o el ancho.
        todos("h2.titulo, #cuentas h2, .cta h2").forEach((h) =>
          SplitText.create(h, {
            type: "lines",
            mask: "lines",
            linesClass: "renglon-t",
            autoSplit: true,
            onSplit: (partes) => gsap.from(partes.lines, { yPercent: 120, duration: 0.8, stagger: 0.12, ease: "power4.out", scrollTrigger: { trigger: h, start: "top 85%" } }),
          }),
        );

        // Monedas y Kori que flotan.
        todos(".flota").forEach((el, i) => gsap.to(el, { y: -16, rotation: i % 2 ? 10 : -10, duration: 1.6 + i * 0.25, ease: "sine.inOut", repeat: -1, yoyo: true }));

        // Cierre: la tarjeta sube, Kori entra de un brinco y se queda saludando.
        const alLlegar = { trigger: "#cierre", start: "top 75%" };
        gsap.from(".cta", { y: 90, scale: 0.94, autoAlpha: 0, duration: 0.7, ease: "power3.out", scrollTrigger: alLlegar });
        gsap.from(".cta-kori .kori-vivo", { y: 220, scale: 0.4, rotation: -30, duration: 0.9, delay: 0.2, ease: "back.out(1.6)", scrollTrigger: alLlegar });
        gsap.from(".cta-globo", { scale: 0, duration: 0.5, delay: 0.8, ease: "back.out(2.5)", scrollTrigger: alLlegar });
        gsap.to(".cta-kori", { y: -14, duration: 1.4, ease: "sine.inOut", repeat: -1, yoyo: true });

        // El pie se va destapando por debajo del cierre.
        gsap.fromTo("footer", { yPercent: -45 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: "#cierre", start: "bottom bottom", end: () => `+=${raiz.current!.querySelector("footer")!.offsetHeight}`, scrub: true } });

        // El hilo sigue desde el enredo: la punta va a dos tercios de la pantalla y al fondo queda completo.
        const camino = armarCamino(raiz.current!);
        const seguir = () => {
          const fondo = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 4;
          camino.avanzar(fondo ? Infinity : window.innerHeight * 0.65 - raiz.current!.getBoundingClientRect().top);
        };
        const repintar = () => {
          camino.pintar();
          seguir();
        };
        lenis.on("scroll", seguir);
        window.addEventListener("scroll", seguir, { passive: true });
        ScrollTrigger.addEventListener("refresh", repintar);
        limpiar.push(() => {
          window.removeEventListener("scroll", seguir);
          ScrollTrigger.removeEventListener("refresh", repintar);
          camino.limpiar();
        });
        seguir();

        // Botones magnéticos.
        todos(".iman").forEach((boton) =>
          alMover(
            boton,
            (e) => {
              const r = boton.getBoundingClientRect();
              gsap.to(boton, { x: (e.clientX - r.left - r.width / 2) * 0.3, y: (e.clientY - r.top - r.height / 2) * 0.4 });
            },
            () => void gsap.to(boton, { x: 0, y: 0, ease: "elastic.out(1,.4)" }),
          ),
        );

        return () => limpiar.forEach((f) => f());
      });
    },
    { scope: raiz },
  );

  return (
    <div ref={raiz} className="lp">
      {children}
    </div>
  );
}
