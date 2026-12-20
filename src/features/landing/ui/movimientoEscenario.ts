import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type Lenis from "lenis";
import { BOLSO_EJEMPLO, PEDIDO_EJEMPLO, aDolares, gananciaEnElConteo, type Centavos } from "@/domain";
import { formatearDolaresSueltos } from "@/lib/formato";
import { textos } from "@/lib/textos";

// El movimiento de la portada (Escenario.tsx y Mas.tsx). No pinta nada: lee los `data-e` del HTML. Todo se crea dentro del `gsap.matchMedia`
// de Movimiento (escritorio con movimiento, ver escenario.css), así que se limpia solo al cambiar de tamaño o salir de la página.

const t = textos.landing.escenario;
const e = <T extends HTMLElement = HTMLElement>(nombre: string) => document.querySelector<T>(`[data-e="${nombre}"]`);
const todos = <T extends HTMLElement = HTMLElement>(nombre: string) => Array.from(document.querySelectorAll<T>(`[data-e="${nombre}"]`));
const dolares = (c: Centavos) => formatearDolaresSueltos(aDolares(c));
/** Qué parte del ancho de la foto del hero ocupa Kori (su esquina), antes de crecer. */
const KORI_EN_DISCO = 0.3;
const poner = (nombre: string, texto: string) => {
  const el = e(nombre);
  if (el) el.textContent = texto;
};

const escalaHero = () => {
  const kori = e("kori");
  const disco = e("foto");
  return kori && disco && kori.offsetWidth ? (disco.offsetWidth * KORI_EN_DISCO) / kori.offsetWidth : 0.5;
};

/** Al cargar, en cualquier tamaño: el titular sube, el marcador se dibuja, la foto entra con sus dos piezas y Kori cae en su esquina. */
export function entradaHero() {
  if (!e("l1")) return;
  gsap.from([e("l1"), e("l2"), e("l3")], { yPercent: 70, autoAlpha: 0, stagger: 0.12, duration: 1, ease: "power3.out" });
  gsap.fromTo(e("marca"), { clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0% 0 0)", duration: 0.9, delay: 0.9, ease: "power3.inOut" });
  gsap.from([e("hs"), e("hb")], { y: 30, autoAlpha: 0, stagger: 0.12, duration: 0.9, delay: 0.5 });
  gsap.from(e("pil"), { y: 24, autoAlpha: 0, duration: 0.8, delay: 0.3 });
  gsap.from(e("foto"), { y: 70, autoAlpha: 0, duration: 1.1, delay: 0.3, ease: "power3.out" });
  gsap.from(todos("flota"), { y: 30, scale: 0.9, autoAlpha: 0, stagger: 0.15, duration: 0.8, delay: 1.1, ease: "back.out(1.6)" });
  // Kori ya está en el hero, en la esquina de la foto: de ahí sale el círculo que abre la historia
  gsap.fromTo(e("kori"), { y: -90, autoAlpha: 0, scale: 0.15, rotation: -90 }, { y: 0, autoAlpha: 1, scale: escalaHero(), rotation: 0, duration: 1.1, delay: 1.3, ease: "back.out(1.8)" });
}

/** La frase final se parte en palabras que se oscurecen al bajar. */
export function fraseAlBajar() {
  const frase = e("frase");
  if (!frase) return;
  const original = frase.textContent ?? "";
  frase.innerHTML = original
    .split(" ")
    .map((w) => `<span>${w}</span>`)
    .join(" ");
  gsap.to(frase.querySelectorAll("span"), {
    color: "var(--color-tinta-12)",
    stagger: 0.1,
    ease: "none",
    scrollTrigger: { trigger: frase, start: "top 75%", end: "bottom 45%", scrub: true },
  });
  return () => {
    frase.textContent = original;
  };
}

/**
 * El escenario fijo: una sola línea de tiempo atada al scroll. Devuelve la función que deja los textos como los pinta el servidor
 * (el estado final, completo), por si la pantalla cambia de tamaño y se vuelve a la versión que fluye.
 */
export function armarEscenario(lenis: Lenis): () => void {
  const ped = PEDIDO_EJEMPLO;
  const bolso = BOLSO_EJEMPLO;
  const vw = window.innerWidth;
  const W = () => Math.min(900, window.innerWidth * 0.62);
  const H = () => Math.min(580, window.innerHeight * 0.72);
  const PH = () => Math.min(640, window.innerHeight * 0.8);
  const PW = 380;

  const pasos = todos("paso").concat(todos("paso-panel"));
  const pasosPor = new Map(todos("paso").map((p, i) => [p, i] as const).concat(todos("paso-panel").map((p, i) => [p, i] as const)));
  const restaurar = () => {
    poner("saldo", dolares(0 as Centavos));
    poner("url", t.tienda.url);
    poner("ganancia", dolares(bolso.ganancia));
    poner("ganancia-texto", t.cuentas.teQueda);
    pasos.forEach((p) => p.classList.add("on"));
  };
  // Al empezar, el pedido está sin pagar y el bolso sin descontar
  poner("saldo", dolares(ped.total));
  poner("url", t.tienda.urlPanel);
  poner("ganancia", dolares(bolso.precio));
  poner("ganancia-texto", t.cuentas.precioVenta);
  pasos.forEach((p) => p.classList.toggle("on", (pasosPor.get(p) ?? 0) === 0));

  gsap.set(e("app"), { xPercent: -50, yPercent: -50 });
  gsap.set(todos("antes").concat(todos("despues")), { yPercent: -50 });
  gsap.set(e("ficha"), { yPercent: 105 });
  gsap.set(todos("producto"), { flexBasis: "31.5%" });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: e("escenario"), start: "top top", end: "+=1900%", scrub: 0.8, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
  });
  tl.addLabel("antes", 2.4).addLabel("comoFunciona", 7.7).addLabel("tienda", 6.6).addLabel("pedido", 11.8).addLabel("cuentas", 15.3);
  const nota = (nombre: string, tiempo: number, dx: number) => tl.fromTo(e(`co-${nombre}`), { autoAlpha: 0, x: dx }, { autoAlpha: 1, x: 0, duration: 0.45 }, tiempo);
  const fuera = (nombres: string[], tiempo: number) => tl.to(nombres.map((n) => e(`co-${n}`)), { autoAlpha: 0, duration: 0.3 }, tiempo);

  // 1. El hero se despide ordenado (todo sube y se va), Kori viaja al centro de la pantalla y gira; el círculo nace justo detrás de él y crece hasta cubrirlo todo
  const kori = e("kori");
  const lima = e("lima");
  const circulo = { r: 0 };
  const esc = e("escenario");
  const centro = () => ({ x: (esc?.clientWidth ?? window.innerWidth) / 2 - (kori?.offsetLeft ?? 0), y: (esc?.clientHeight ?? window.innerHeight) / 2 - (kori?.offsetTop ?? 0) });
  // Mientras se explica el problema, Kori espera en la esquina de arriba a la derecha
  const rincon = () => ({ x: (esc?.clientWidth ?? window.innerWidth) - 100 - (kori?.offsetLeft ?? 0), y: 160 - (kori?.offsetTop ?? 0) });
  tl.to([e("pil"), e("l1"), e("l2"), e("l3"), e("hs"), e("hb")], { y: -50, autoAlpha: 0, stagger: 0.05, duration: 0.5 }, 0.1)
    .to(e("foto"), { scale: 0.92, autoAlpha: 0, duration: 0.8 }, 0.1)
    .to(kori, { x: () => centro().x, y: () => centro().y, scale: 1.15, duration: 1, ease: "power2.inOut" }, 0.15)
    .to(kori, { rotation: 720, duration: 1.5, ease: "power2.in" }, 1.1)
    .to(
      circulo,
      {
        r: () => Math.hypot(esc?.clientWidth ?? 0, esc?.clientHeight ?? 0) / 2 + 24,
        duration: 1.5,
        ease: "power2.in",
        onUpdate: () => {
          // El círculo sale del centro real de Kori, donde esté en ese momento
          if (!lima || !kori || !esc) return;
          const k = kori.getBoundingClientRect();
          const caja = esc.getBoundingClientRect();
          lima.style.clipPath = `circle(${circulo.r}px at ${k.left + k.width / 2 - caja.left}px ${k.top + k.height / 2 - caja.top}px)`;
        },
      },
      1.1,
    )
    .to(kori, { x: () => rincon().x, y: () => rincon().y, scale: 1, duration: 0.8, ease: "power2.inOut" }, 2.6);

  // 2. El problema: cada cosa de antes (chat, cuaderno, nota) se tacha, se endereza, y al lado aparece lo que hace Kora
  tl.to(e("prob"), { autoAlpha: 1, duration: 0.4 }, 2.5).fromTo(todos("fila"), { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, stagger: 0.15, duration: 0.4 }, 2.8);
  todos("fila").forEach((fila, i) => {
    const inicio = 3.6 + i * 0.5;
    const antes = fila.querySelector<HTMLElement>('[data-e="antes"]');
    const despues = fila.querySelector<HTMLElement>('[data-e="despues"]');
    tl.to(antes, { "--x": 1, duration: 0.25 }, inicio)
      .to(antes, { rotation: 0, opacity: 0.45, duration: 0.35 }, inicio + 0.3)
      .fromTo(despues, { autoAlpha: 0, x: -30, scale: 0.94 }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.4, ease: "back.out(1.6)" }, inicio + 0.4);
  });

  // 3. El círculo se encoge hasta ser la ventana de la tienda
  tl.set(e("limawin"), { display: "block", clipPath: "inset(0px 0px 0px 0px round 0px)" }, 5.4)
    .set(e("lima"), { display: "none" }, 5.4)
    .set(e("escenario"), { backgroundColor: "var(--color-noche-1)" }, 5.4)
    .to(e("prob"), { autoAlpha: 0, duration: 0.4 }, 5.4)
    .to(e("kori"), { x: () => rincon().x + vw * 0.3, rotation: 1080, duration: 1.1, ease: "power1.in" }, 5.4)
    .to(
      e("limawin"),
      { clipPath: () => `inset(${(window.innerHeight - H()) / 2}px ${(window.innerWidth - W()) / 2}px ${(window.innerHeight - H()) / 2}px ${(window.innerWidth - W()) / 2}px round 22px)`, duration: 1.1 },
      5.6,
    )
    .to(e("app"), { autoAlpha: 1, duration: 0.4 }, 6.3)
    .set(e("limawin"), { display: "none" }, 6.8);

  // 4. Tu tienda: el enlace se escribe y entran los productos
  const url = { p: 0 };
  tl.to(e("s1"), { autoAlpha: 1, duration: 0.3 }, 6.7)
    .to(url, { p: 1, duration: 0.8, ease: "none", onUpdate: () => poner("url", t.tienda.url.slice(0, Math.floor(url.p * t.tienda.url.length))) }, 6.7)
    .fromTo(todos("producto"), { y: 34, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: 0.08, duration: 0.4 }, 6.8);
  // El cursor entra, pasa por el bolso (se levanta) y lo toca
  const primero = e("producto");
  const objetivo = () => ({ x: (primero?.offsetLeft ?? 0) + (primero?.offsetWidth ?? 0) * 0.55, y: (primero?.offsetTop ?? 0) + (primero?.offsetHeight ?? 0) * 0.5 });
  tl.fromTo(e("cursor"), { autoAlpha: 0, x: () => objetivo().x + 260, y: () => objetivo().y + 170 }, { autoAlpha: 1, x: () => objetivo().x, y: () => objetivo().y, duration: 0.8 }, 7.3)
    .add(() => primero?.classList.add("lev"), 8.05)
    .add(() => primero?.classList.remove("lev"), 7.2)
    .to(e("cursor"), { scale: 0.82, duration: 0.1, yoyo: true, repeat: 1 }, 8.1)
    .to(e("cursor"), { autoAlpha: 0, duration: 0.3 }, 9)
    .add(() => primero?.classList.remove("lev"), 9.2);
  nota("foto", 7.8, -24);
  nota("doble", 8.1, 24);
  nota("variantes", 8.4, -24);
  fuera(["foto", "doble", "variantes"], 9.2);

  // 5. La ventana se vuelve el celular de tu cliente
  tl.to(e("app"), { width: PW, height: PH, borderRadius: 38, duration: 1 }, 9.2)
    .to(e("bar"), { height: 0, autoAlpha: 0, duration: 0.6 }, 9.2)
    .to(todos("producto"), { flexBasis: "47.5%", duration: 1 }, 9.2)
    .to(e("ficha"), { yPercent: 0, duration: 0.6 }, 10.3);
  nota("compran", 10.5, 24);
  nota("cobro", 10.8, -24);
  fuera(["compran", "cobro"], 11.6);

  // 6. El celular vuelve a ser panel: el pedido, sus abonos y el seguimiento
  tl.to(e("ficha"), { yPercent: 105, duration: 0.3 }, 11.6)
    .to(e("s1"), { autoAlpha: 0, duration: 0.4 }, 11.8)
    .to(e("app"), { width: W, height: H, borderRadius: 14, duration: 1 }, 11.8)
    .to(e("bar"), { height: 46, autoAlpha: 1, duration: 0.6 }, 12)
    .add(() => poner("url", t.pedido.url), 12.0)
    .to(e("s2"), { autoAlpha: 1, duration: 0.4 }, 12.4);
  nota("comprobante", 12.6, -24);
  const abono = { v: 0 };
  const pagado = (v: number) => ped.total - gananciaEnElConteo(ped.abono1, Math.min(1, v)) - gananciaEnElConteo(ped.abono2, Math.max(0, v - 1));
  tl.to(e("abono1"), { autoAlpha: 1, duration: 0.3 }, 13)
    .to(e("abono2"), { autoAlpha: 1, duration: 0.3 }, 13.7)
    .to(e("barra"), { width: `${(ped.abono1 / ped.total) * 100}%`, duration: 0.5 }, 13)
    .to(e("barra"), { width: "100%", duration: 0.5 }, 13.7)
    .to(abono, { v: 2, duration: 1.2, ease: "none", onUpdate: () => poner("saldo", dolares(pagado(abono.v) as Centavos)) }, 13);
  tl.fromTo(e("seguimiento"), { autoAlpha: 0, x: 70, rotation: 9 }, { autoAlpha: 1, x: 0, rotation: 3, duration: 0.6 }, 13.8);
  nota("seguimiento", 14.2, 24);
  const avance = { v: 0 };
  tl.to(
    avance,
    {
      v: 1,
      duration: 0.9,
      ease: "none",
      onUpdate: () => {
        const n = Math.floor(avance.v * 3.999);
        pasos.forEach((p) => p.classList.toggle("on", (pasosPor.get(p) ?? 0) <= n));
      },
    },
    14.2,
  );
  fuera(["comprobante", "seguimiento"], 15.1);
  tl.to(e("seguimiento"), { autoAlpha: 0, x: 40, duration: 0.4 }, 15.1);

  // 7. Tus cuentas: del precio a lo que te queda, el mes y el balance
  tl.to(e("s2"), { autoAlpha: 0, duration: 0.4 }, 15.3)
    .add(() => poner("url", t.cuentas.url), 15.5)
    .to(e("s3"), { autoAlpha: 1, duration: 0.4 }, 15.7);
  const cuenta = { v: 0 };
  const segmentos = todos("seg");
  tl.to(
    cuenta,
    {
      v: 1,
      duration: 1.1,
      ease: "none",
      onUpdate: () => {
        poner("ganancia", dolares((bolso.precio - gananciaEnElConteo((bolso.precio - bolso.ganancia) as Centavos, cuenta.v)) as Centavos));
        poner("ganancia-texto", cuenta.v >= 1 ? t.cuentas.teQueda : t.cuentas.precioVenta);
      },
    },
    16,
  );
  segmentos.forEach((s, i) => tl.fromTo(s, { width: 0 }, { width: `${s.dataset.w}`, duration: i === 0 ? 0.5 : 0.3 }, [16, 16.5, 16.8][i]));
  tl.to(e("ganancia"), { color: "var(--color-turquesa-11)", duration: 0.3 }, 17);
  todos("semana").forEach((b, i) => tl.fromTo(b, { height: 0 }, { height: `calc(${b.dataset.h} * 0.58)`, duration: 0.5 }, 16.4 + i * 0.12));
  nota("costo", 16.2, -24);
  todos("barra-producto").forEach((b, i) => tl.fromTo(b, { width: 0 }, { width: `${b.dataset.w}`, duration: 0.5 }, 17.2 + i * 0.12));
  tl.fromTo(todos("chip"), { autoAlpha: 0 }, { autoAlpha: 1, stagger: 0.15, duration: 0.3 }, 18.1);
  nota("balance", 18.4, 24);
  tl.to({}, { duration: 1.2 });

  // La barra marca dónde vas
  // La barra sigue el orden de la página: Cómo funciona (desde la tienda hasta tus cuentas), Qué incluye, Preguntas frecuentes
  const vistas = { como: false, incluye: false, preguntas: false };
  const activar = (nombre: keyof typeof vistas | null) => document.querySelectorAll<HTMLElement>("[data-sec]").forEach((a) => a.setAttribute("data-activo", a.dataset.sec === nombre ? "1" : "0"));
  const refrescar = () => activar(vistas.preguntas ? "preguntas" : vistas.incluye ? "incluye" : vistas.como ? "como" : null);
  const desde = (id: string, clave: "incluye" | "preguntas") =>
    ScrollTrigger.create({ trigger: document.getElementById(id), start: "top 65%", end: "max", onToggle: (self) => { vistas[clave] = self.isActive; refrescar(); } });
  const seguirIncluye = desde("mas", "incluye");
  const seguirPreguntas = desde("preguntas", "preguntas");
  tl.eventCallback("onUpdate", () => {
    const x = tl.time();
    vistas.como = x >= 6.6;
    refrescar();
  });
  // Los enlaces de la barra viajan a cada parada de la historia
  const st = tl.scrollTrigger;
  // Todos los viajes de la barra duran según la distancia (la historia es larga) y arrancan y frenan suave
  const viajar = (destino: number) => {
    const metros = Math.abs(destino - window.scrollY);
    lenis.scrollTo(destino, { duration: Math.min(3, Math.max(1.2, metros / 3500)), easing: (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2), lock: true });
  };
  const irA = (etiqueta: string) => {
    if (!st) return;
    viajar(st.start + (tl.labels[etiqueta] / tl.duration()) * (st.end - st.start) + 4);
  };
  // Dónde empieza cada sección: las que se anclan (el riel) empiezan donde su ScrollTrigger, no donde está su caja
  const inicioDe = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return null;
    const fijo = ScrollTrigger.getAll().find((x) => x.trigger === el && x.pin);
    return fijo ? fijo.start : el.getBoundingClientRect().top + window.scrollY - 72;
  };
  const clic = (ev: Event) => {
    const enlace = (ev.target as HTMLElement).closest<HTMLAnchorElement>(".esc-nav .ls a");
    if (!enlace) return;
    const parada = enlace.dataset.ir;
    const destino = parada ? null : inicioDe((enlace.getAttribute("href") ?? "").slice(1));
    if (!parada && destino === null) return;
    ev.preventDefault();
    ev.stopPropagation();
    if (parada) irA(parada);
    else if (destino !== null) viajar(destino);
  };
  document.addEventListener("click", clic, true);

  // 8. Y además: el riel se desplaza de lado
  const riel = e("riel");
  if (riel) {
    gsap.to(riel, {
      x: () => -(riel.scrollWidth - window.innerWidth),
      ease: "none",
      scrollTrigger: { trigger: e("mas"), start: "top top", end: () => `+=${riel.scrollWidth}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
    });
    gsap.from(todos("panel"), { y: 80, autoAlpha: 0, stagger: 0.1, duration: 0.8, scrollTrigger: { trigger: e("mas"), start: "top 60%", once: true } });
  }

  return () => {
    document.removeEventListener("click", clic, true);
    seguirIncluye.kill();
    seguirPreguntas.kill();
    activar(null);
    restaurar();
  };
}
