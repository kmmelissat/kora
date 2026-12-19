import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { aDolares, gananciaEnElConteo } from "@/domain";
import { formatearDolaresSueltos } from "@/lib/formato";
import { tecleado } from "../mini";

// El movimiento de las escenas de la portada (Escenas.tsx). No pinta nada: lee los `data-*` del HTML. Las dos funciones se llaman
// dentro del `gsap.matchMedia` de Movimiento, así que todo lo que crean se limpia solo al cambiar de tamaño o salir de la página.

const q = <T extends Element = HTMLElement>(raiz: ParentNode, sel: string) => Array.from(raiz.querySelectorAll<T>(sel));
const ancho = () => window.innerWidth;
const alto = () => window.innerHeight;

/** Al cargar (en cualquier tamaño): las palabras del titular suben una a una, el resaltado se dibuja y el resto aparece. */
export function entradaPortada() {
  const t1 = document.querySelector<HTMLElement>("[data-t1]");
  if (!t1) return;
  gsap.from(q(t1, ".wd"), { yPercent: 115, duration: 1, stagger: 0.09, ease: "power4.out", delay: 0.15 });
  gsap.from(q(t1, "[data-entra]"), { autoAlpha: 0, y: 24, duration: 0.8, stagger: 0.12, ease: "power3.out", delay: 0.7 });
  gsap.fromTo(q(t1, "mark"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, ease: "power3.inOut", delay: 0.8 });
}

/** Cada escena fija la pantalla y avanza con el scroll (`scrub`); `largo` es cuánto se baja, en pantallas. */
function fijar(escena: HTMLElement, tl: gsap.core.Timeline, largo: number) {
  ScrollTrigger.create({ animation: tl, trigger: escena, start: "top top", end: `+=${largo * 100}%`, pin: true, scrub: 0.7, anticipatePin: 1, invalidateOnRefresh: true });
}

/** Las escenas que vienen después entran como una tarjeta redondeada que se agranda hasta llenar la pantalla. */
function entrarComoTarjeta(escena: HTMLElement) {
  const fondo = escena.querySelector("[data-fondo]");
  if (!fondo) return;
  gsap.fromTo(fondo, { scale: 0.86, borderRadius: "7vw" }, { scale: 1, borderRadius: 0, ease: "none", scrollTrigger: { trigger: escena, start: "top bottom", end: "top top", scrub: true } });
}

/** El chat se desborda, todo viaja hacia un punto y un círculo lima se abre y deja un pedido ordenado. */
function pedidos(escena: HTMLElement) {
  const burbujas = q(escena, "[data-burbuja]");
  const t2 = q(escena, "[data-t2]");
  const palabrasT2 = q(escena, "[data-t2] .wd");
  gsap.set(t2, { autoAlpha: 1 });
  gsap.set(palabrasT2, { yPercent: 115, autoAlpha: 0 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.to(q(escena, "[data-entra]"), { autoAlpha: 0, y: -24, duration: 0.6 }, 1.2);
  burbujas.forEach((b, i) => {
    const lado = i % 2 ? 1 : -1;
    tl.fromTo(
      b,
      { autoAlpha: 0, x: () => lado * ancho() * 0.7, y: () => ((i % 3) - 1) * alto() * 0.5, rotate: lado * 40, scale: 0.6 },
      { autoAlpha: 1, x: 0, y: 0, rotate: lado * (2 + (i % 3) * 2), scale: 1, duration: 1.1, ease: "back.out(1.5)", immediateRender: false },
      1.4 + i * 0.32,
    );
  });
  tl.to(q(escena, "[data-t1] h1"), { opacity: 0.13, filter: "blur(7px)", duration: 2 }, 2);
  // todo viaja hacia el pedido
  tl.to(burbujas, {
    x: (_i, el: HTMLElement) => ancho() * 0.72 - (el.offsetLeft + el.offsetWidth / 2),
    y: (_i, el: HTMLElement) => alto() * 0.5 - (el.offsetTop + el.offsetHeight / 2),
    scale: 0.15,
    rotate: 0,
    autoAlpha: 0,
    duration: 1.4,
    ease: "power3.in",
    stagger: 0.07,
  }, 5.2);
  tl.to(q(escena, "[data-t1]"), { autoAlpha: 0, duration: 0.5 }, 5.2);
  tl.to(q(escena, "[data-lima]"), { clipPath: "circle(80% at 72% 55%)", duration: 1.8, ease: "power2.inOut" }, 5.4);
  tl.fromTo(q(escena, "[data-ticket]"), { autoAlpha: 0, scale: 0.5, rotate: -12, y: 90 }, { autoAlpha: 1, scale: 1, rotate: 2, y: 0, duration: 1.3, ease: "back.out(1.5)" }, 6.5);
  tl.from(q(escena, "[data-ticket] [data-fila]"), { autoAlpha: 0, y: 16, stagger: 0.32, duration: 0.5 }, 7.2);
  tl.to(palabrasT2, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.2 }, 6.9);
  tl.to({}, { duration: 1.4 });
  fijar(escena, tl, 5.2);
}

/** El enlace se escribe letra por letra y, de él, estallan las fotos de la tienda. */
function enlace(escena: HTMLElement) {
  entrarComoTarjeta(escena);
  const url = escena.querySelector<HTMLElement>("[data-url]");
  const tipeo = escena.querySelector<HTMLElement>("[data-tipeo]");
  const fotos = q(escena, "[data-foto]");
  const palabras = q(escena, "h2 .wd");
  const texto = tipeo?.textContent ?? "";
  const avance = { n: 0 };
  gsap.set(url, { xPercent: -50, yPercent: -50 });
  gsap.set(palabras, { yPercent: 115, autoAlpha: 0 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.fromTo(url, { scale: 1.5, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.8 }, 0);
  if (tipeo) {
    tl.to(avance, { n: texto.length, duration: 1.6, ease: "none", onUpdate: () => (tipeo.textContent = tecleado(texto, avance.n)) }, 0.6);
  }
  fotos.forEach((f, i) => {
    tl.from(f, {
      x: () => ancho() / 2 - (f.offsetLeft + f.offsetWidth / 2),
      y: () => alto() * 0.54 - (f.offsetTop + f.offsetHeight / 2),
      scale: 0,
      rotate: 0,
      duration: 1.3,
      ease: "back.out(1.4)",
    }, 2.4 + i * 0.14);
  });
  tl.to(palabras, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.25 }, 3.2);
  tl.from(q(escena, "[data-frase]"), { autoAlpha: 0, y: 24, duration: 0.7 }, 3.6);
  tl.to({}, { duration: 1.2 });
  fijar(escena, tl, 3.3);
}

/** Un pedido viaja por el tablero, de Pendiente a Entregado, y al llegar estalla en chispas. */
function tablero(escena: HTMLElement) {
  entrarComoTarjeta(escena);
  const viajero = escena.querySelector<HTMLElement>("[data-viajero]");
  const huecos = q(escena, "[data-hueco]");
  const estados = q(escena, "[data-estado]");
  const chispas = q(escena, "[data-chispa]");
  const palabras = q(escena, "h2 .wd");
  if (!viajero || huecos.length < 2) return;
  const donde = (i: number) => ({ x: huecos[i].offsetLeft, y: huecos[i].offsetTop });
  const LEJOS = 90;
  gsap.set(palabras, { yPercent: 115, autoAlpha: 0 });
  gsap.set(estados, { autoAlpha: 0 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.to(palabras, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.15 }, 0.2);
  tl.from(q(escena, "[data-frase]"), { autoAlpha: 0, y: 24, duration: 0.7 }, 0.9);
  tl.from(q(escena, "[data-tarjeta]"), { autoAlpha: 0, y: 40, stagger: 0.15, duration: 0.6 }, 0.4);
  tl.fromTo(
    viajero,
    { autoAlpha: 0, scale: 0.8, x: () => donde(0).x, y: () => donde(0).y, width: () => huecos[0].offsetWidth },
    { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(1.6)", invalidateOnRefresh: true },
    1.2,
  );
  tl.to(estados[0], { autoAlpha: 1, duration: 0.3 }, 1.4);
  for (let i = 1; i < huecos.length; i++) {
    const t0 = 2.4 + (i - 1) * 1.2;
    tl.to(viajero, { x: () => donde(i).x, y: () => donde(i).y, duration: 1, ease: "power2.inOut", invalidateOnRefresh: true }, t0);
    tl.to(estados[i - 1], { autoAlpha: 0, y: -8, duration: 0.3 }, t0 + 0.5);
    tl.fromTo(estados[i], { autoAlpha: 0, y: 8 }, { autoAlpha: 1, y: 0, duration: 0.3 }, t0 + 0.6);
  }
  // al llegar a Entregado: estalla
  tl.fromTo(
    chispas,
    { scale: 0, x: 0, y: 0, autoAlpha: 1 },
    { scale: 1, x: (_i, el: HTMLElement) => Number(el.dataset.dx) * LEJOS, y: (_i, el: HTMLElement) => Number(el.dataset.dy) * LEJOS, autoAlpha: 0, duration: 0.9, ease: "power2.out" },
    2.4 + (huecos.length - 1) * 1.2 + 0.6,
  );
  tl.to({}, { duration: 1.2 });
  fijar(escena, tl, 4);
}

/** El número de la ganancia sube de cero con el scroll y la cuenta que lo explica entra por la derecha. */
function ganancia(escena: HTMLElement) {
  entrarComoTarjeta(escena);
  const numero = escena.querySelector<HTMLElement>("[data-numero]");
  const total = Number(numero?.dataset.cuenta ?? 0);
  const palabras = q(escena, "h2 .wd");
  const avance = { v: 0 };
  gsap.set(palabras, { yPercent: 115, autoAlpha: 0 });

  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.to(palabras, { yPercent: 0, autoAlpha: 1, duration: 0.8, stagger: 0.2 }, 0);
  tl.from(q(escena, "[data-frase]"), { autoAlpha: 0, y: 24, duration: 0.7 }, 0.6);
  if (numero) {
    tl.from(numero, { yPercent: 40, scale: 0.85, transformOrigin: "0% 100%", duration: 1.2 }, 0.3);
    tl.fromTo(
      avance,
      { v: 0 },
      { v: 1, duration: 3, ease: "power1.inOut", onUpdate: () => (numero.textContent = formatearDolaresSueltos(aDolares(gananciaEnElConteo(total, avance.v)))) },
      0.5,
    );
  }
  tl.from(q(escena, "[data-fila]"), { autoAlpha: 0, x: 60, stagger: 0.5, duration: 0.7 }, 1.2);
  tl.to({}, { duration: 1.2 });
  fijar(escena, tl, 3);
}

/** Quién la hace: las palabras se encienden de a una con el scroll y, a media frase, entra el panel de cómo va hoy. */
function quien(escena: HTMLElement) {
  entrarComoTarjeta(escena);
  const palabras = q(escena, "[data-resalta] .wd");
  gsap.set(palabras, { opacity: 0.18 });
  const PASO = 0.12;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
  tl.to(palabras, { opacity: 1, duration: 0.4, stagger: PASO, ease: "none" }, 0.2);
  tl.from(q(escena, "[data-panel]"), { autoAlpha: 0, x: 120, duration: 0.9 }, 2);
  tl.from(q(escena, "[data-sello]"), { scale: 0, rotate: -70, autoAlpha: 0, duration: 1, ease: "back.out(1.7)" }, 2.4);
  tl.from(q(escena, "[data-pop]"), { scale: 0, autoAlpha: 0, duration: 0.5, stagger: PASO, ease: "back.out(3)" }, 2.8);
  tl.to({}, { duration: 1.5 });
  fijar(escena, tl, 3.5);
}

/** Escritorio con movimiento: las escenas fijas, atadas al scroll. */
export function armarEscenas() {
  const escena = (nombre: string) => document.querySelector<HTMLElement>(`[data-escena="${nombre}"]`);
  const a = escena("pedidos");
  const b = escena("enlace");
  const c = escena("tablero");
  const d = escena("ganancia");
  if (a) pedidos(a);
  if (b) enlace(b);
  if (c) tablero(c);
  if (d) ganancia(d);
  const e = escena("quien");
  const f = escena("preguntas");
  if (e) quien(e);
  if (f) entrarComoTarjeta(f);
}
