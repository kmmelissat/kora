"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef, type ReactNode } from "react";
import { armarPuente } from "./puente";

gsap.registerPlugin(useGSAP, ScrollTrigger);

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
          const ir = (e: MouseEvent) => {
            if (!(e.target as Element).closest('a[href="#como"]')) return;
            e.preventDefault();
            const st = como.scrollTrigger!;
            window.scrollTo({ top: st.start + ((st.end - st.start) * INTRO) / como.duration() + 2, behavior: "smooth" });
          };
          document.addEventListener("click", ir);
          limpiar.push(() => document.removeEventListener("click", ir), puente.limpiar);
        }

        // Tarjetas que se levantan, números que cuentan e inclinación con el puntero.
        gsap.from(".b", { rotationX: -55, y: 120, opacity: 0, stagger: 0.06, duration: 0.5, ease: "power3.out", scrollTrigger: { trigger: ".bento", start: "top 95%" } });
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
        // Las cuentas en vivo: Karla paga lo que falta, la moneda vuela al balance y las cifras se mueven solas.
        const bento = uno(".bento");
        const moneda = uno(".moneda");
        const barra = uno(".abonado i");
        const pill = uno(".debe-pill");
        // La pastilla cambia de texto dándose vuelta; las cifras no se cambian de golpe, cuentan.
        const cifras = todos("#cuentas [data-luego]")
          .filter((el) => el !== pill)
          .map((el) => {
            const antes = el.textContent!;
            const hallado = antes.match(/[\d,]+(\.\d+)?/)!;
            const decimales = hallado[1] ? hallado[1].length - 1 : 0;
            const numero = (t: string) => Number(t.match(/[\d,]+(\.\d+)?/)![0].replaceAll(",", ""));
            const [de, a] = [numero(antes), numero(el.dataset.luego!)];
            return { el, antes, pintar: (v: number) => (el.textContent = antes.replace(hallado[0], (de + (a - de) * v).toLocaleString("en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales }))) };
          });
        const pago = { v: 0 };
        const contar = () => cifras.forEach((c) => c.pintar(pago.v));
        const debia = pill.textContent;
        const pagado = (si: boolean) => {
          pill.textContent = si ? pill.dataset.luego! : debia;
          pill.classList.toggle("pagado", si);
        };
        limpiar.push(() => {
          cifras.forEach((c) => (c.el.textContent = c.antes));
          pagado(false);
        });
        const centro = (el: HTMLElement, eje: "x" | "y") => {
          const r = el.getBoundingClientRect();
          const base = bento.getBoundingClientRect();
          return eje === "x" ? r.left - base.left + r.width / 2 - moneda.offsetWidth / 2 : r.top - base.top + r.height / 2 - moneda.offsetHeight / 2;
        };
        const destino = uno(".saldo [data-luego]");
        const textos = cifras.map((c) => c.el);
        gsap.from(barra, { width: 0, duration: 0.6, ease: "power2.out", scrollTrigger: { trigger: bento, start: "top 90%" } });
        gsap.from(".hoja .par, .hoja > .gris", { x: -24, opacity: 0, stagger: 0.03, duration: 0.3, scrollTrigger: { trigger: bento, start: "top 90%" } });
        const cuentas = gsap
          .timeline({ delay: 0.9, repeat: -1, repeatDelay: 0.8, repeatRefresh: true, scrollTrigger: { trigger: bento, start: "top 85%", end: "bottom top", toggleActions: "play pause resume pause" } })
          .set(moneda, { x: () => centro(barra.parentElement!, "x"), y: () => centro(barra.parentElement!, "y") })
          .fromTo(moneda, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "back.out(2)", immediateRender: false })
          .to(barra, { width: "100%", duration: 0.6, ease: "power2.inOut" }, "<")
          .to(moneda, { x: () => centro(destino, "x"), duration: 0.9, ease: "power1.inOut" }, "vuelo")
          .to(moneda, { y: () => centro(destino, "y") - 110, duration: 0.45, ease: "power2.out" }, "vuelo")
          .to(moneda, { y: () => centro(destino, "y"), duration: 0.45, ease: "power2.in" }, "vuelo+=.45")
          .to(moneda, { rotation: "+=360", duration: 0.9, ease: "none" }, "vuelo")
          .to(moneda, { autoAlpha: 0, scale: 0.3, duration: 0.25, ease: "power2.in" })
          .fromTo(pago, { v: 0 }, { v: 1, duration: 0.8, ease: "power2.out", immediateRender: false, onUpdate: contar }, "<")
          .fromTo(textos, { scale: 1 }, { scale: 1.18, duration: 0.3, ease: "sine.inOut", repeat: 1, yoyo: true, immediateRender: false }, "<")
          .to(pill, { scaleY: 0, duration: 0.15, ease: "power1.in" }, "<")
          .call(pagado, [true])
          .to(pill, { scaleY: 1, duration: 0.35, ease: "back.out(2)" })
          // De vuelta al principio con el mismo cuidado: nada salta.
          .to(pill, { scaleY: 0, duration: 0.15, ease: "power1.in" }, "+=2.6")
          .call(pagado, [false])
          .to(pill, { scaleY: 1, duration: 0.3, ease: "power1.out" })
          .to(pago, { v: 0, duration: 0.7, ease: "power2.inOut", onUpdate: contar }, "<")
          .to(barra, { width: "55%", duration: 0.7, ease: "power2.inOut" }, "<");

        cuentas.timeScale(1.6);

        todos(".b").forEach((el) => {
          gsap.set(el, { transformPerspective: 900 });
          const a = gsap.quickTo(el, "rotationX", { duration: 0.4 });
          const b = gsap.quickTo(el, "rotationY", { duration: 0.4 });
          alMover(
            el,
            (e) => {
              const r = el.getBoundingClientRect();
              b(((e.clientX - r.left) / r.width - 0.5) * 12);
              a((0.5 - (e.clientY - r.top) / r.height) * 12);
            },
            () => {
              a(0);
              b(0);
            },
          );
        });

        // Kori: cada mensaje se escribe en la barra, se manda y cae como renglón; el total del día se mueve.
        const escrito = uno(".escrito");
        const hoy = uno(".hoy");
        const boton = uno(".barra-kori i");
        const renglones = todos(".libreta li").reverse(); // en el orden en que se dicen
        const total = hoy.textContent;
        const kori = gsap.timeline({ repeat: -1, repeatDelay: 1.5, scrollTrigger: { trigger: "#kori", start: "top 80%", end: "bottom top", toggleActions: "play pause resume pause" } });
        kori.set(renglones, { display: "none" }).call(() => void (hoy.textContent = "$0"));
        let suma = 0;
        renglones.forEach((li) => {
          const texto = li.dataset.tu!;
          const letras = { n: 0 };
          suma += Number(li.dataset.monto);
          const vas = `$${suma}`;
          kori
            .fromTo(letras, { n: 0 }, { n: texto.length, duration: texto.length * 0.025, ease: "none", immediateRender: false, onUpdate: () => void (escrito.textContent = texto.slice(0, Math.round(letras.n))) })
            .to(boton, { scale: 0.8, duration: 0.1, repeat: 1, yoyo: true }, "+=.15")
            .call(() => void (escrito.textContent = ""))
            .set(li, { display: "flex" })
            // El hueco se abre de a poco (el margen compensa el espacio entre renglones) para que los de abajo no salten.
            .fromTo(li, { height: 0, paddingTop: 0, paddingBottom: 0, marginBottom: -10, overflow: "hidden" }, { height: "auto", paddingTop: 12, paddingBottom: 12, marginBottom: 0, duration: 0.4, ease: "power2.inOut", immediateRender: false })
            .fromTo(li, { x: -120, rotation: -6, scale: 0.8, autoAlpha: 0 }, { x: 0, rotation: 0, scale: 1, autoAlpha: 1, duration: 0.4, ease: "back.out(1.8)", immediateRender: false }, "<.1")
            .call(() => void (hoy.textContent = vas))
            .to({}, { duration: 0.6 });
        });
        limpiar.push(() => {
          hoy.textContent = total;
          escrito.textContent = "";
          gsap.set(renglones, { clearProps: "all" });
        });

        // Precios: las pastillas saltan una tras otra (los precios cuentan con `data-n`).
        gsap.from(".planes li", { y: 40, scale: 0.6, autoAlpha: 0, stagger: 0.1, duration: 0.6, ease: "back.out(2)", scrollTrigger: { trigger: ".planes", start: "top 92%" } });

        // Cierre: lluvia de monedas y Kori que llega corriendo.
        const cierre = uno("#cierre");
        todos(".lluvia").forEach((m) => {
          gsap.set(m, { visibility: "visible" });
          gsap.fromTo(
            m,
            { y: -80, scale: gsap.utils.random(0.5, 1.5) },
            { y: () => cierre.offsetHeight + 80, rotationY: 720, rotation: gsap.utils.random(0, 360), duration: gsap.utils.random(3, 7), delay: -gsap.utils.random(0, 7), repeat: -1, ease: "none" },
          );
        });
        gsap.from("#corre", { x: () => -innerWidth, ease: "none", scrollTrigger: { trigger: cierre, start: "top bottom", end: "top top", scrub: 1 } });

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
