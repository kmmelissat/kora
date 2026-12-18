"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useRef, type ReactNode } from "react";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import type { Muestras } from "./tipos";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// La ventana se dibuja a un tamaño fijo y se escala para caber entera en el espacio que deja el titular
const GRANDE = { w: 1100, h: 640 };
const COMPACTA = { w: 500, h: 720 };
const BARRA = 40;

const CUADRICULA =
  "bg-[linear-gradient(to_right,rgb(14_31_43/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(14_31_43/0.045)_1px,transparent_1px)] bg-size-[6rem_6rem]";

const [catalogo, inventario, pedidos, envios, ganancia] = t.funciones.lista;
const e = t.escenas;

/** Los cinco capítulos que siguen al hero: el texto cambia, la ventana viaja y el fondo se abre desde ella. */
const CAPITULOS = [
  { ...catalogo, ...e.enlace, fondo: "bg-lima-9", color: "text-tinta-12", pieza: null },
  { ...inventario, texto: inventario.resuelve, fondo: "bg-celeste-7", color: "text-tinta-12", pieza: "inventario" },
  { ...pedidos, ...e.pedidos, fondo: "bg-violeta-6", color: "text-tinta-12", pieza: "progreso" },
  { ...envios, texto: envios.resuelve, fondo: "bg-turquesa-7", color: "text-tinta-12", pieza: "envio" },
  { ...ganancia, ...e.ganancia, fondo: "bg-tinta-12", color: "text-white", pieza: "ganancia" },
] as const;
const PIEZAS = ["inventario", "progreso", "envio", "ganancia"] as const;

/** Las cifras de Inicio que cuentan hacia arriba al llegar. */
const CIFRAS: [string, number, (n: number) => string][] = [
  ["$274", 274, (n) => `$${Math.round(n)}`],
  ["$612", 612, (n) => `$${Math.round(n)}`],
  ["41", 41, (n) => String(Math.round(n))],
];

/**
 * La portada y el viaje. La app se usa sola (un cliente compra, cae el pedido, sube la ganancia) y al bajar la misma
 * ventana se fija, se corre a un lado y cambia de pantalla mientras el fondo se abre en círculo desde ella y las piezas
 * reales de cada función se asoman. Sin JS o con "menos movimiento" queda Inicio armado y la lista de funciones debajo.
 */
export function Historia({ muestras }: { muestras: Muestras }) {
  const marco = useRef<HTMLElement>(null);
  const escenario = useRef<HTMLDivElement>(null);
  const ajuste = useRef<HTMLDivElement>(null);
  const viaje = useRef<HTMLDivElement>(null);
  const flota = useRef<HTMLDivElement>(null);
  const ventana = useRef<HTMLDivElement>(null);
  const h = t.hero;

  useGSAP(
    () => {
      const q = gsap.utils.selector(marco);
      const sec = marco.current!;
      const fit = ajuste.current!;
      const via = viaje.current!;
      const v = ventana.current!;
      const flo = flota.current!;
      const sitio = escenario.current!;

      // Cabe entera: se escala al menor de los dos lados y se centra arriba
      const ajustar = () => {
        const compacto = sitio.clientWidth < 760;
        const d = compacto ? COMPACTA : GRANDE;
        v.toggleAttribute("data-compacto", compacto);
        fit.style.width = `${d.w}px`;
        fit.style.height = `${d.h}px`;
        gsap.set(fit, { xPercent: -50, transformOrigin: "50% 0", scale: Math.min(1.4, sitio.clientWidth / d.w, sitio.clientHeight / d.h) });
      };
      ajustar();
      const observador = new ResizeObserver(ajustar);
      observador.observe(sitio);

      const mm = gsap.matchMedia(marco);
      mm.add({ movimiento: "(prefers-reduced-motion: no-preference)", ancha: "(min-width: 1024px) and (min-height: 600px)" }, (ctx) => {
        const ancha = Boolean(ctx.conditions?.ancha);
        const [e0, e1, e2] = [0, 1, 2].map((i) => q(`[data-escena="${i}"]`)[0] as HTMLElement);
        const cursor = q(".h-cursor")[0];
        const clic = q(".h-clic")[0];
        const aviso = q(".h-aviso")[0];
        const url = q(".h-url")[0] as HTMLElement;
        const fondos = q(".v-fondo");
        const caps = q(".v-cap");
        const piezas = q(".v-pieza");
        const hojas = Array.from(e2.querySelectorAll<HTMLElement>("*")).filter((el) => !el.children.length);
        const cuentas = CIFRAS.map(([texto, n, fmt]) => ({ el: hojas.find((el) => (el.dataset.final ?? el.textContent) === texto), n, fmt, obj: { v: 0 } }));
        cuentas.forEach((c) => c.el && (c.el.dataset.final = c.el.dataset.final ?? c.el.textContent ?? ""));

        // Dónde está un elemento, en el espacio de la ventana (con su escala)
        const aqui = (el: Element, ancla = 0.5) => {
          const a = v.getBoundingClientRect();
          const b = el.getBoundingClientRect();
          const s = a.width / v.offsetWidth;
          return { x: (b.left - a.left + b.width * ancla) / s, y: (b.top - a.top + b.height * 0.5) / s };
        };
        const foto = e0.querySelector("img") as HTMLElement;
        const tarjeta = (foto.closest("a") ?? foto.parentElement ?? foto) as HTMLElement;
        const fila = Array.from(e1.querySelectorAll("tr, li")).find((f) => f.textContent?.includes("Dani")) as HTMLElement | undefined;
        const resalte = getComputedStyle(document.documentElement).getPropertyValue("--color-lima-5").trim() || "#dfe9b8";

        // De dónde se abre cada fondo: del centro de la ventana cuando viaja a un lado; de abajo cuando no
        const origen = ancha ? "70% 56%" : "50% 72%";
        gsap.set(fondos, { visibility: "visible", clipPath: `circle(0% at ${origen})` });
        gsap.set(caps, { autoAlpha: 1 });
        gsap.set(caps.flatMap((c) => Array.from(c.children)), { autoAlpha: 0, y: 50 });
        gsap.set(piezas, { autoAlpha: 0, y: 140, rotate: 7, scale: 0.88 });
        gsap.set([e1, e2], { autoAlpha: 0 });
        gsap.set(cursor, { autoAlpha: 0 });
        cuentas.forEach((c) => c.el && (c.el.textContent = c.fmt(0)));

        // ───────── Primer acto: la app se usa sola ─────────
        const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
        // El titular se arma letra por letra, con rebote; el resalte se pinta debajo
        const titulo = SplitText.create(q(".h-linea"), { type: "lines,chars", mask: "lines", charsClass: "h-letra" });
        gsap.set(v, { rotationY: -12, rotationX: 5, rotationZ: 1, transformPerspective: 1800 });
        const dentros = q(".hp-in");
        const lejos = (i: number) => ({ x: i % 2 ? 260 : -220, y: i % 3 ? 340 : -300, rotate: (i % 2 ? 1 : -1) * (40 + i * 9), scale: 0.3 });
        intro
          .from(titulo.chars, { yPercent: 120, rotate: 14, duration: 1.1, stagger: 0.025, ease: "back.out(1.8)" }, 0.1)
          .from(q(".h-resalte"), { scaleX: 0, duration: 0.9, ease: "power4.out" }, 0.9)
          .from(q(".h-lado"), { y: 24, autoAlpha: 0, duration: 0.9 }, 0.8)
          .from(v, { rotationY: -62, y: 220, scale: 0.8, autoAlpha: 0, duration: 1.7 }, 0.3)
          .from(e0.querySelectorAll("img"), { y: 40, scale: 0.9, autoAlpha: 0, duration: 0.9, stagger: 0.08 }, 0.95);
        dentros.forEach((el, i) => {
          const l = lejos(i);
          intro.from(el, { x: l.x, y: l.y, rotate: l.rotate, scale: l.scale, autoAlpha: 0, duration: 1.3, ease: "elastic.out(1, 0.65)" }, 1.1 + i * 0.14);
        });

        const toca = (t0: gsap.Position) => {
          intro.fromTo(clic, { scale: 0, autoAlpha: 0.7 }, { scale: 1, autoAlpha: 0, duration: 0.7, ease: "power2.out" }, t0).fromTo(cursor, { scale: 1 }, { scale: 0.8, duration: 0.09, yoyo: true, repeat: 1, ease: "power2.out" }, t0);
        };
        intro
          .set(cursor, { x: () => v.offsetWidth * 0.8, y: () => v.offsetHeight * 0.92 }, "+=0.2")
          .to(cursor, { autoAlpha: 1, duration: 0.3 })
          .to(cursor, { x: () => aqui(foto).x, y: () => aqui(foto).y, duration: 1, ease: "power3.inOut" })
          .addLabel("toca1");
        toca("toca1");
        intro
          .to(tarjeta, { scale: 0.96, duration: 0.12, yoyo: true, repeat: 1, ease: "power2.out" }, "toca1")
          .fromTo(aviso, { y: -28, scale: 0.92, autoAlpha: 0 }, { y: 0, scale: 1, autoAlpha: 1, duration: 0.8, ease: "back.out(1.7)" }, "toca1+=0.5")
          .to(cursor, { x: () => v.offsetWidth * 0.5, y: () => v.offsetHeight * 0.55, duration: 0.9, ease: "power2.inOut" }, "toca1+=0.5")
          .add(() => void (url.textContent = h.urls[1]), "+=0.6")
          .fromTo(e1, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0% round 1.5rem)" }, { clipPath: "inset(0% 0% 0% 0% round 0rem)", duration: 1, ease: "expo.inOut" }, "<")
          .to(e0, { scale: 0.96, duration: 1, ease: "expo.inOut" }, "<")
          .to(aviso, { autoAlpha: 0, y: -20, duration: 0.5, ease: "power2.in" }, "<0.2");
        if (fila) {
          intro
            .from(Array.from(fila.children), { y: -18, autoAlpha: 0, duration: 0.8, stagger: 0.05 }, "<0.6")
            .fromTo(fila, { backgroundColor: resalte }, { backgroundColor: "rgba(0,0,0,0)", duration: 1.6, ease: "power2.out" }, "<")
            .to(cursor, { x: () => aqui(fila, 0.2).x, y: () => aqui(fila).y, duration: 0.9, ease: "power3.inOut" }, "<0.3")
            .addLabel("toca2");
          toca("toca2");
        }
        intro
          .add(() => void (url.textContent = h.urls[2]), "+=0.5")
          .fromTo(e2, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 0.8 }, "<")
          .to(e1, { autoAlpha: 0, duration: 0.5, ease: "power1.out" }, "<0.4")
          .addLabel("cuenta");
        cuentas.forEach((c) => {
          if (!c.el) return;
          const el = c.el;
          intro.to(c.obj, { v: c.n, duration: 1.4, ease: "power3.out", onUpdate: () => void (el.textContent = c.fmt(c.obj.v)), onComplete: () => void (el.textContent = el.dataset.final ?? "") }, "cuenta+=0.2");
        });
        intro.to(cursor, { autoAlpha: 0, duration: 0.5 }, "cuenta+=1.4");

        // Si bajan antes de que termine, el acto se completa en el acto: nada queda a medias
        const saltar = () => {
          if (window.scrollY > 4 && intro.progress() < 1) intro.progress(1, false);
        };
        window.addEventListener("scroll", saltar, { passive: true });

        // Vida propia: todo flota sin parar, cada pieza a su ritmo, y sigue al cursor con su profundidad
        const flotando = [
          gsap.to(flo, { y: 12, duration: 2.6, ease: "sine.inOut", yoyo: true, repeat: -1 }),
          ...q(".hp-idle").map((el, i) => gsap.to(el, { y: i % 2 ? -16 : 16, rotate: i % 2 ? -2.5 : 2.5, duration: 2.1 + i * 0.35, ease: "sine.inOut", yoyo: true, repeat: -1, delay: i * 0.3 })),
        ];
        const mueve = q(".hp-par").map((el) => ({ x: gsap.quickTo(el, "x", { duration: 0.9, ease: "power3.out" }), y: gsap.quickTo(el, "y", { duration: 0.9, ease: "power3.out" }), prof: Number((el as HTMLElement).dataset.prof) }));
        const xFlo = gsap.quickTo(flo, "x", { duration: 1, ease: "power3.out" });
        const sigue = (ev: PointerEvent) => {
          const nx = ev.clientX / window.innerWidth - 0.5;
          const ny = ev.clientY / window.innerHeight - 0.5;
          const f = window.scrollY > 40 ? 0 : 1;
          xFlo(nx * 26 * f);
          mueve.forEach((m) => (m.x(nx * m.prof * 70 * f), m.y(ny * m.prof * 50 * f)));
        };
        sec.addEventListener("pointermove", sigue);

        // ───────── Segundo acto: el viaje, fijado y atado al scroll ─────────
        // Dónde queda la ventana en cada capítulo (en pantallas anchas va a la derecha, más grande)
        const pose = () => {
          if (!ancha) return { x: 0, y: 0, k: 1 };
          const s = sec.getBoundingClientRect();
          const f = fit.getBoundingClientRect();
          const base = f.width / fit.offsetWidth;
          const k = Math.min((s.width * 0.55) / f.width, (s.height * 0.8) / f.height);
          return { x: (s.width * 0.7 - (f.left - s.left) - f.width / 2) / base, y: (s.height * 0.56 - (f.top - s.top) - f.height / 2) / base, k };
        };
        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: { trigger: sec, start: "top top", end: () => `+=${Math.round(window.innerHeight * 6.5)}`, pin: true, scrub: 0.8, anticipatePin: 1, invalidateOnRefresh: true },
        });
        const capitulo = (i: number, t0: number) => {
          const hijos = Array.from(caps[i].children);
          // El fondo se abre en círculo desde la ventana y los capítulos anteriores se apagan
          tl.to(fondos[i], { clipPath: `circle(150% at ${origen})`, duration: 1.2 }, t0);
          if (i > 0) tl.to(Array.from(caps[i - 1].children), { autoAlpha: 0, y: -40, stagger: 0.04, duration: 0.5, ease: "power2.in" }, t0);
          tl.to(hijos, { autoAlpha: 1, y: 0, stagger: 0.07, duration: 0.7, ease: "power3.out" }, t0 + 0.45);
          const pieza = CAPITULOS[i].pieza;
          const previa = i > 0 ? CAPITULOS[i - 1].pieza : null;
          if (previa) tl.to(q(`[data-pieza="${previa}"]`), { autoAlpha: 0, y: -70, scale: 0.94, duration: 0.6, ease: "power2.in" }, t0);
          if (pieza) tl.to(q(`[data-pieza="${pieza}"]`), { autoAlpha: 1, y: 0, rotate: 0, scale: 1, duration: 1, ease: "back.out(1.3)" }, t0 + 0.5);
        };

        // 1 · Enlace: el titular sube y se va, la ventana viaja y cambia a la tienda
        tl.to(q(".h-cab"), { y: -90, autoAlpha: 0, duration: 0.7, ease: "power2.in" }, 0)
          .to(v, { rotationY: 0, rotationX: 0, rotationZ: 0, duration: 1.2 }, 0)
          // El desorden se junta: cada pieza gira y se mete en la ventana
          .to(q(".hp-in"), {
            x: (_i: number, el: Element) => { const a = fit.getBoundingClientRect(); const b = el.getBoundingClientRect(); return `+=${a.left + a.width / 2 - (b.left + b.width / 2)}`; },
            y: (_i: number, el: Element) => { const a = fit.getBoundingClientRect(); const b = el.getBoundingClientRect(); return `+=${a.top + a.height / 2 - (b.top + b.height / 2)}`; },
            rotate: "+=220", scale: 0.1, autoAlpha: 0, stagger: 0.07, duration: 0.9, ease: "power3.in",
          }, 0);
        if (ancha) tl.to(via, { x: () => pose().x, y: () => pose().y, scale: () => pose().k, duration: 1.3, ease: "power3.inOut" }, 0);
        tl.add(() => void (url.textContent = h.urls[0]), 0.5)
          .set(e0, { zIndex: 3 }, 0.4)
          .fromTo(e0, { autoAlpha: 1, clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, immediateRender: false }, 0.4);
        capitulo(0, 0.2);

        capitulo(1, 2);
        // 3 · Pedidos: la ventana gira un poco y cae la lista
        capitulo(2, 3.6);
        tl.add(() => void (url.textContent = h.urls[1]), 3.9)
          .set(e1, { zIndex: 4 }, 3.8)
          .fromTo(e1, { autoAlpha: 1, clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, immediateRender: false }, 3.8)
          .fromTo(via, { rotationY: 0 }, { rotationY: -9, duration: 0.8, yoyo: true, repeat: 1, ease: "sine.inOut", transformPerspective: 1600, immediateRender: false }, 3.7);
        capitulo(3, 5.2);
        // 5 · Ganancia: vuelve Inicio y el dinero sube
        capitulo(4, 6.8);
        tl.add(() => void (url.textContent = h.urls[2]), 7.1)
          .set(e2, { zIndex: 5 }, 7)
          .fromTo(e2, { autoAlpha: 1, clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1, immediateRender: false }, 7)
          .to({}, { duration: 1.2 }, 8.4);

        return () => {
          window.removeEventListener("scroll", saltar);
          sec.removeEventListener("pointermove", sigue);
          flotando.forEach((a) => a.kill());
          url.textContent = h.urls[0];
          cuentas.forEach((c) => c.el && (c.el.textContent = c.el.dataset.final ?? ""));
        };
      });
      return () => observador.disconnect();
    },
    { scope: marco },
  );

  // Una pieza real que flota por su cuenta: tres capas (sigue al cursor > flota > entra y se junta)
  const pieza = (clase: string, prof: number, hijo: ReactNode) => (
    <div className={`hp-par absolute ${clase}`} data-prof={prof}>
      <div className="hp-idle">
        <div className="hp-in" inert>
          {hijo}
        </div>
      </div>
    </div>
  );

  return (
    <>
      <section ref={marco} className={`relative flex h-svh min-h-136 flex-col items-center overflow-hidden bg-fondo pt-22 text-tinta-12 ${CUADRICULA}`}>
        {/* Los fondos de cada capítulo: solo existen con movimiento (GSAP los muestra) */}
        {CAPITULOS.map((c) => (
          <div key={c.nombre} aria-hidden="true" className={`v-fondo invisible absolute inset-0 z-1 ${c.fondo}`} />
        ))}
        <div aria-hidden="true" className={`pointer-events-none absolute inset-0 z-2 ${CUADRICULA}`} />

        <div className="h-cab relative z-5 flex w-[min(78rem,94%)] flex-col gap-5 lg:absolute lg:top-[24%] lg:left-[6%] lg:w-[54%]">
          <h1 className="font-heading text-[clamp(2.6rem,11vw,3.6rem)] leading-[0.92] tracking-[-0.04em] min-[900px]:text-[clamp(3rem,6.6vw,7.6rem)]" aria-label={h.titulo}>
            {h.lineas.map((l, i) => (
              <span key={l} aria-hidden="true" className="h-linea relative block w-fit">
                {i === 2 && <i className="h-resalte absolute inset-x-[-0.05em] bottom-[0.08em] -z-1 h-[0.34em] origin-left rounded-full bg-lima-9" />}
                {l}
              </span>
            ))}
          </h1>
          <div className="h-lado flex flex-col items-start gap-4 text-[0.95rem] leading-snug text-tinta-11 min-[900px]:text-[1.1rem]">
            <p>{h.etiqueta}</p>
            <a href="#lista" className="inline-flex items-center rounded-full bg-tinta-12 px-6 py-3.5 text-[0.95rem] font-bold text-white transition-colors hover:bg-violeta-9">
              {t.unirme}
            </a>
          </div>
        </div>

        {/* El texto de cada capítulo: arriba en celular, a la izquierda en pantallas anchas */}
        <div className="pointer-events-none absolute inset-x-[6%] top-24 z-5 max-lg:h-40 lg:inset-x-auto lg:inset-y-0 lg:left-[6%] lg:w-[29%] motion-reduce:hidden">
          {CAPITULOS.map((c, i) => (
            <div key={c.nombre} className={`v-cap invisible absolute inset-x-0 top-0 lg:top-1/2 lg:-translate-y-1/2 ${c.color}`}>
              <p className="mono-et">{`0${i + 1} · ${c.nombre}`}</p>
              <h2 className="mt-2 font-heading text-[clamp(1.9rem,3.6vw,3.8rem)] leading-none tracking-tight text-balance">{c.titulo}</h2>
              <p className="mt-3 text-[0.95rem] leading-snug opacity-85 lg:mt-5 lg:text-xl">{c.texto}</p>
              <ul className="mt-5 flex flex-col max-lg:hidden">
                {c.puntos.map((x) => (
                  <li key={x} className="border-t border-current/20 py-2.5 font-semibold">
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div ref={escenario} className="relative z-4 mt-6 mb-5 w-[min(78rem,94%)] flex-1 lg:absolute lg:top-[16%] lg:right-[3%] lg:m-0 lg:h-[74%] lg:w-[54%]">
          <div ref={ajuste} className="absolute top-0 left-1/2">
            <div ref={viaje} className="size-full">
             <div ref={flota} className="size-full">
              <div
                ref={ventana}
                inert
                aria-hidden="true"
                className="relative size-full overflow-hidden rounded-[1.75rem] bg-fondo text-texto shadow-[0_0_0_1.5px_var(--color-tinta-12),0_2rem_5rem_rgb(14_31_43/0.18)] [&[data-compacto]_aside]:hidden"
              >
                <div className="relative z-20 flex items-center gap-2 border-b border-linea bg-superficie px-4" style={{ height: BARRA }}>
                  <i className="size-3 rounded-full bg-tinta-5" />
                  <i className="size-3 rounded-full bg-tinta-5" />
                  <i className="size-3 rounded-full bg-tinta-5" />
                  <span className="h-url mx-auto rounded-full bg-fondo px-6 py-0.5 text-xs text-tinta-10">{h.urls[0]}</span>
                </div>
                <div className="relative" style={{ height: `calc(100% - ${BARRA}px)` }}>
                  <div data-escena="0" className="absolute inset-0 overflow-hidden bg-superficie">
                    {muestras.heroTienda}
                  </div>
                  <div data-escena="1" className="absolute inset-0 overflow-hidden bg-fondo">
                    {muestras.heroPedidos}
                  </div>
                  <div data-escena="2" className="absolute inset-0 overflow-hidden bg-fondo">
                    {muestras.heroInicio}
                  </div>
                  <div className="h-aviso absolute top-4 right-4 z-30 flex items-center gap-3 rounded-2xl bg-tinta-12 px-4 py-3 text-white opacity-0 shadow-[0_1rem_2.5rem_rgb(14_31_43/0.3)]">
                    <i className="size-2.5 rounded-full bg-lima-9" />
                    <span>
                      <b className="block text-sm">{t.aviso.titulo}</b>
                      <span className="text-xs text-white/70">{t.aviso.texto}</span>
                    </span>
                  </div>
                  <div className="h-cursor pointer-events-none absolute top-0 left-0 z-40 opacity-0">
                    <i className="h-clic absolute -top-5 -left-5 size-10 rounded-full bg-lima-9 opacity-0" />
                    <svg width="26" height="26" viewBox="0 0 24 24" className="relative drop-shadow-md" fill="none">
                      <path d="M4 3l7 17 2.5-7.2L21 10 4 3z" fill="var(--color-tinta-12)" stroke="white" strokeWidth="1.5" strokeLinejoin="round" />
                    </svg>
                  </div>
                </div>
              </div>
             </div>
            </div>
          </div>
        </div>

        {/* Las piezas reales del hero: flotan alrededor de la ventana y, al bajar, se juntan en ella */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-7 motion-reduce:hidden">
          {pieza("top-[9%] right-[47%] w-44 max-lg:hidden", 0.9, <div className="rotate-[-5deg] drop-shadow-[0_1.5rem_2rem_rgb(14_31_43/0.25)]">{muestras.producto}</div>)}
          {pieza("top-[5%] right-[1%] w-60 max-lg:top-[34%] max-lg:right-[2%] max-lg:w-48", 1.2, <div className="rotate-[4deg] drop-shadow-[0_1.5rem_2rem_rgb(14_31_43/0.25)] max-lg:scale-90">{muestras.ganancia}</div>)}
          {pieza("bottom-[27%] right-[42%] max-lg:bottom-[4%] max-lg:left-[4%] max-lg:right-auto", 0.6, (
            <div className="flex items-center gap-3 rounded-2xl bg-tinta-12 px-4 py-3 text-white shadow-[0_1rem_2.5rem_rgb(14_31_43/0.3)]">
              <i className="size-2.5 rounded-full bg-lima-9" />
              <span>
                <b className="block text-sm">{t.aviso.titulo}</b>
                <span className="text-xs text-white/70">{t.aviso.texto}</span>
              </span>
            </div>
          ))}
          {pieza("bottom-[4%] right-[2%] w-56 max-lg:hidden", 1.4, <div className="rotate-[-3deg] drop-shadow-[0_1.5rem_2rem_rgb(14_31_43/0.25)]">{muestras.progreso}</div>)}
          {pieza("bottom-[6%] left-[6%] w-72 max-lg:hidden", 0.8, (
            <div className="flex flex-col gap-2 text-sm">
              <p className="ml-auto w-fit rounded-3xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground shadow-lg">{t.kori.mensajes[1].tu}</p>
              <p className="w-fit rounded-3xl rounded-bl-md bg-white px-4 py-2.5 text-tinta-12 shadow-lg">{t.kori.mensajes[1].kora}</p>
            </div>
          ))}
        </div>

        {/* Las piezas reales de cada función, que se asoman junto a la ventana */}
        <div className="pointer-events-none absolute right-3 bottom-4 z-6 w-[20rem] lg:right-auto lg:bottom-[6%] lg:left-[30%] lg:w-[24rem] motion-reduce:hidden">
          {PIEZAS.map((p) => (
            <div key={p} data-pieza={p} inert className="v-pieza invisible absolute right-0 bottom-0 w-full origin-bottom-left drop-shadow-[0_1.5rem_2rem_rgb(14_31_43/0.25)] max-lg:origin-bottom-right max-lg:scale-[0.8]">
              {muestras[p]}
            </div>
          ))}
        </div>
      </section>

      {/* Con "menos movimiento" no hay viaje: las funciones van en una lista simple */}
      <section id="funciones" className="hidden px-5 py-20 motion-reduce:block">
        <ol className="mx-auto flex max-w-[48rem] flex-col gap-12">
          {CAPITULOS.map((c, i) => (
            <li key={c.nombre}>
              <p className="mono-et text-primary">{`0${i + 1} · ${c.nombre}`}</p>
              <h2 className="mt-2 font-heading text-4xl leading-none">{c.titulo}</h2>
              <p className="mt-3 text-lg">{c.texto}</p>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
