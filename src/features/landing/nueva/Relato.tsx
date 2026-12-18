"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { landingNueva as t } from "@/lib/textos/landingNueva";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const CUADRICULA =
  "bg-[linear-gradient(to_right,rgb(14_31_43/0.045)_1px,transparent_1px),linear-gradient(to_bottom,rgb(14_31_43/0.045)_1px,transparent_1px)] bg-size-[6rem_6rem]";
const H2 = "text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.98] tracking-tight text-balance";
const CON_MOVIMIENTO = "(prefers-reduced-motion: no-preference)";

/** El problema: los mensajes de siempre, en un solo párrafo que se va encendiendo al bajar. */
export function Problema() {
  const raiz = useRef<HTMLElement>(null);
  const p = t.escenas.desorden;

  useGSAP(
    () => {
      gsap.matchMedia(raiz).add(CON_MOVIMIENTO, () => {
        gsap.from(gsap.utils.selector(raiz)(".re-msj"), { opacity: 0.12, stagger: 0.5, ease: "none", scrollTrigger: { trigger: raiz.current!.querySelector(".re-parrafo"), start: "top 85%", end: "bottom 45%", scrub: true } });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className="cuadricula px-5 py-32"><div className="mx-auto max-w-[78rem] text-left">
      <p className="mono-et mb-6 text-primary">El problema</p>
      <p className="re-parrafo font-heading text-[clamp(2rem,4.4vw,4rem)] leading-[1.25] tracking-tight">
        {t.preguntasCliente.map((m, i) => (
          <span key={m}>
            <span className={`re-msj ${i % 3 === 1 ? "re-burbuja" : ""}`}>{m}</span>{" "}
          </span>
        ))}
      </p>
      <h2 data-titulo className="mt-20 text-[clamp(1.75rem,3.2vw,2.75rem)] leading-tight">
        {p.titulo}
      </h2>
      <p className="mt-3 text-lg text-muted-foreground">{p.texto}</p>
    </div></section>
  );
}

/**
 * Antes y con Kora: los apuntes sueltos están regados por la pantalla, y al bajar cada uno vuela a su lugar,
 * se tacha y se vuelve el pedido, el gasto o el apartado que era.
 */
export function Antes() {
  const raiz = useRef<HTMLElement>(null);
  const o = t.orden;

  useGSAP(
    () => {
      gsap.matchMedia(raiz).add({ movimiento: CON_MOVIMIENTO, ancha: "(min-width: 768px)" }, (ctx) => {
        const q = gsap.utils.selector(raiz);
        const notas = q(".an-nota");
        const filas = q(".an-fila");
        const lienzo = q(".an-lienzo")[0];
        const caja = () => lienzo.getBoundingClientRect();
        const ancha = Boolean(ctx.conditions?.ancha);

        // Regadas al azar (siempre las mismas, que se vea a mano pero estable) por la mitad izquierda
        const regadas = [
          [0.04, 0.04, -7],
          [0.5, 0.1, 5],
          [0.22, 0.42, -3],
          [0.62, 0.5, 8],
          [0.06, 0.78, 4],
          [0.46, 0.82, -6],
        ];
        gsap.set(filas.flatMap((f) => Array.from(f.querySelectorAll(".an-orden"))), { autoAlpha: 0, scale: 0.9 });
        const dispersar = () =>
          notas.forEach((n, i) => {
            const c = caja();
            const [fx, fy, giro] = regadas[i % regadas.length];
            gsap.set(n, { left: 0, top: 0, x: c.width * fx * (ancha ? 0.5 : 0.7), y: c.height * fy, rotate: giro, scale: 1, autoAlpha: 1 });
          });
        dispersar();

        const tl = gsap.timeline({
          defaults: { ease: "power3.inOut" },
          scrollTrigger: { trigger: raiz.current!, start: "top top", end: () => `+=${Math.round(window.innerHeight * 3.2)}`, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true, onRefresh: dispersar },
        });
        tl.from(q(".an-titulo"), { y: 60, autoAlpha: 0, duration: 0.6, ease: "power3.out" }, 0);
        notas.forEach((n, i) => {
          const fila = filas[i];
          const orden = fila.querySelector(".an-orden")!;
          const t0 = 0.5 + i * 0.9;
          // Vuela hasta el lugar de su fila, se endereza, se tacha y se vuelve el pedido
          tl.to(n, { x: () => ancha ? fila.getBoundingClientRect().left - caja().left : 12, y: () => fila.getBoundingClientRect().top - caja().top + (ancha ? 0 : 0), rotate: 0, duration: 0.9 }, t0)
            .to(n.querySelector(".an-raya"), { scaleX: 1, duration: 0.35, ease: "power2.out" }, t0 + 0.55)
            .to(n, { autoAlpha: 0, duration: 0.3, ease: "power2.out" }, t0 + 0.75)
            .to(orden, { autoAlpha: 1, scale: 1, duration: 0.5, ease: "back.out(1.6)" }, t0 + 0.7);
        });
        tl.to({}, { duration: 0.8 });
      });
    },
    { scope: raiz },
  );

  return (
    <section ref={raiz} className={`relative flex min-h-svh flex-col justify-center overflow-hidden px-5 py-16 ${CUADRICULA}`}>
      <div className="mx-auto w-full max-w-[78rem]">
        <div className="an-titulo grid items-end gap-2 md:grid-cols-2">
          <h2 className={`${H2} text-muted-foreground`}>{o.antes}</h2>
          <h2 className={`${H2} text-primary`}>{o.despues}</h2>
        </div>
        <p className="mt-3 max-w-[32rem] text-lg text-muted-foreground">{o.texto}</p>
        <div className="an-lienzo relative mt-8 grid gap-3 md:grid-cols-[1fr_1fr] md:gap-x-12">
          <div aria-hidden="true" className="hidden md:block" />
          <ul className="flex flex-col gap-3">
            {o.notas.map((n) => (
              <li key={n.quien} className="an-fila flex min-h-[4.25rem] flex-wrap items-center justify-between gap-3 rounded-2xl border border-linea bg-superficie px-5 py-3">
                <span className="an-orden font-heading text-xl md:text-2xl">{n.orden}</span>
                <span className="an-orden rounded-full bg-lima-9 px-4 py-1.5 text-sm font-bold text-tinta-12">{n.estado}</span>
              </li>
            ))}
          </ul>
          {o.notas.map((n) => (
            <p key={n.quien} className="an-nota absolute top-0 left-0 w-[min(19rem,48%)] max-md:w-[calc(100%-1.5rem)] rounded-md bg-crema px-4 py-3 text-base text-tinta-12 shadow-[0_0.6rem_1.4rem_rgb(14_31_43/0.14)]">
              <span className="block text-xs font-bold uppercase opacity-60">{n.quien}</span>
              <span className="relative inline-block">
                {n.dice}
                <span aria-hidden="true" className="an-raya absolute top-1/2 left-0 h-0.5 w-full origin-left scale-x-0 bg-violeta-9" />
              </span>
            </p>
          ))}
        </div>
      </div>
    </section>
  );
}
