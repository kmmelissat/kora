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
      const uno = <T extends Element = HTMLElement>(s: string) => raiz.current!.querySelector<T & HTMLElement>(s)!;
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
        // Funciones: cada tarjeta se achica un poco cuando la siguiente la tapa
        const cartas = todos("[data-carta]");
        cartas.slice(0, -1).forEach((carta, i) => {
          gsap.to(carta, { scale: 0.93 + i * 0.01, transformOrigin: "50% 0%", ease: "none", scrollTrigger: { trigger: cartas[i + 1], start: "top bottom", end: "top 20%", scrub: true } });
        });

        // Cada recorte entra girando y creciendo mientras llega su tarjeta
        cartas.forEach((carta) => {
          gsap.fromTo(carta.querySelector("[data-foco]"), { y: 160, x: 60, rotate: 7, scale: 0.8 }, { y: 0, x: 0, rotate: 0, scale: 1, ease: "power2.out", scrollTrigger: { trigger: carta, start: "top bottom", end: "top 25%", scrub: 0.5 } });
        });

        // El chat se escribe mientras se baja
        todos("[data-globo]").forEach((globo) => {
          gsap.from(globo, { y: 30, scale: 0.85, autoAlpha: 0, duration: 0.45, ease: "power3.out", scrollTrigger: { trigger: globo, start: "top 82%", toggleActions: "play none none reverse" } });
        });

        ScrollTrigger.batch("[data-sube]", { start: "top 90%", once: true, onEnter: (grupo) => gsap.from(grupo, { y: 60, autoAlpha: 0, stagger: 0.1, duration: 0.7, ease: "power3.out" }) });

        // La lista de espera se abre como una máscara
        gsap.fromTo("#lista", { clipPath: "inset(0% 8% 0% 8% round 4rem)" }, { clipPath: "inset(0% 0% 0% 0% round 0rem)", ease: "none", scrollTrigger: { trigger: "#lista", start: "top 90%", end: "top 30%", scrub: true } });

      });

      // Solo en pantallas anchas y con alto suficiente se fija la historia; en el celular las escenas van apiladas
      mm.add("(prefers-reduced-motion: no-preference) and (min-width: 1024px) and (min-height: 640px)", () => {
        const seccion = uno("[data-historia]");
        const escenas = todos("[data-escena]");
        const viajera = uno<HTMLImageElement>("[data-viajera]");
        const n = escenas.length;
        seccion.setAttribute("data-fijo", "");

        // Dónde queda la taza en cada escena: su foto, o la que dibuja el componente real
        const destino = (i: number) => escenas[i].querySelector<HTMLImageElement>('img[data-viaja], img[src*="taza"]');
        let actual = -1;

        const radio = (foto: HTMLElement) => {
          const propio = getComputedStyle(foto).borderRadius;
          return propio === "0px" ? getComputedStyle(foto.parentElement!).borderRadius : propio;
        };

        // Si una pantalla no cabe de alto, se achica entera
        const ajustar = () => {
          escenas.forEach((escena) => {
            const pantalla = escena.querySelector<HTMLElement>("[data-pantalla]")!;
            const contenido = pantalla.firstElementChild as HTMLElement;
            const tope = Number(contenido.dataset.escala ?? 1);
            gsap.set(contenido, { scale: Math.min(tope, pantalla.clientHeight / contenido.offsetHeight), transformOrigin: "50% 50%" });
          });
        };

        const colocar = (i: number, animar: boolean) => {
          const foto = destino(i);
          escenas.forEach((e, j) => e.querySelectorAll("img").forEach((img) => img.classList.toggle("ln-oculta", j === i && img === foto)));
          if (!foto) return void gsap.to(viajera, { autoAlpha: 0, scale: 0.6, duration: 0.35, overwrite: true });
          gsap.set(viajera, { autoAlpha: 1, borderRadius: radio(foto) });
          const marco = seccion.getBoundingClientRect();
          const caja = foto.getBoundingClientRect();
          gsap.to(viajera, { x: caja.left - marco.left, y: caja.top - marco.top, width: caja.width, height: caja.height, scale: 1, duration: animar ? 0.9 : 0, ease: "expo.inOut", overwrite: "auto" });
        };

        const ir = (i: number) => {
          if (i === actual) return;
          const antes = actual;
          const sentido = i > antes ? 1 : -1;
          actual = i;
          escenas.forEach((e, j) => {
            const activa = j === i;
            e.inert = !activa;
            gsap.to(e, { autoAlpha: activa ? 1 : 0, y: activa ? 0 : j < i ? -60 : 60, duration: activa ? 0.6 : 0.3, delay: activa && antes >= 0 ? 0.15 : 0, ease: "power3.out", overwrite: true });
          });
          if (antes < 0) return colocar(i, false);
          // Se mide con la escena ya en su lugar, antes de mover sus piezas
          gsap.set(escenas[i], { y: 0 });
          colocar(i, true);
          // La pieza que lleva la taza solo aparece: si se moviera, la foto que viaja llegaría corrida
          Array.from(escenas[i].querySelectorAll<HTMLElement>("[data-entra]")).forEach((pieza, k) => {
            const quieta = pieza.contains(destino(i));
            gsap.fromTo(pieza, { y: quieta ? 0 : 70 * sentido, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.7, delay: 0.25 + k * 0.08, ease: "power3.out", overwrite: true });
          });
          const lineas = escenas[i].querySelectorAll("[data-linea]");
          gsap.fromTo(lineas, { y: 40 * sentido, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.6, delay: 0.15, stagger: 0.08, ease: "power3.out", overwrite: true });
        };

        gsap.set(escenas, { autoAlpha: 0 });
        ajustar();
        ir(0);

        const fijado = ScrollTrigger.create({
          trigger: seccion,
          start: "top top",
          end: () => `+=${window.innerHeight * 0.7 * n}`,
          pin: true,
          refreshPriority: 1,
          invalidateOnRefresh: true,
          snap: { snapTo: [0, ...escenas.slice(1).map((_, i) => (i + 1.5) / n)], duration: { min: 0.3, max: 0.7 }, delay: 0.1, inertia: false },
          onUpdate: (st) => ir(Math.min(n - 1, Math.floor(st.progress * n))),
        });

        // Entrada: las fotos suben una tras otra
        gsap.from(Array.from(escenas[0].querySelectorAll<HTMLElement>("[data-entra]")).filter((p) => !p.contains(destino(0))), { y: 80, autoAlpha: 0, duration: 0.9, stagger: 0.08, ease: "power3.out" });

        const recolocar = () => {
          ajustar();
          colocar(actual, false);
        };
        ScrollTrigger.addEventListener("refresh", recolocar);
        document.fonts.ready.then(recolocar);

        return () => {
          fijado.kill();
          ScrollTrigger.removeEventListener("refresh", recolocar);
          seccion.removeAttribute("data-fijo");
          escenas.forEach((e) => {
            e.inert = false;
            e.querySelectorAll("img").forEach((img) => img.classList.remove("ln-oculta"));
          });
        };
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
