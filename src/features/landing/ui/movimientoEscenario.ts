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
const poner = (nombre: string, texto: string) => {
  const el = e(nombre);
  if (el) el.textContent = texto;
};

/** Al cargar, en cualquier tamaño: el titular sube, el marcador se dibuja  */
export function entradaHero() {
  if (!e("l1")) return;
  // El recorte del resaltado se quita: las palabras entran enteras, sin bordes que las corten
  gsap.set(e("marca"), { clipPath: "none" });
  // El título entra como un solo bloque (sin palabra por palabra), para que no se sienta cortado
  gsap.from(document.querySelector(".esc-h1"), { y: 24, autoAlpha: 0, duration: 1, ease: "power2.out", clearProps: "transform,opacity,visibility" });
  gsap.from([e("hs"), e("hb")], { scale: 0.85, autoAlpha: 0, stagger: 0.12, duration: 0.8, delay: 0.5, ease: "power2.out" });
  // Las tarjetas del hero suben una tras otra y la cifra cuenta
  gsap.from(todos("bn"), { y: 90, autoAlpha: 0, duration: 1.1, stagger: 0.18, delay: 0.5, ease: "power3.out" });
  todos("bn-num").forEach((el) => {
    const final = el.textContent ?? "";
    const n = Number(el.dataset.n ?? 0);
    const valor = { v: 0 };
    gsap.to(valor, { v: n, duration: 1.4, delay: 0.9, ease: "power2.out", onUpdate: () => void (el.textContent = formatearDolaresSueltos(valor.v)), onComplete: () => void (el.textContent = final) });
  });
  // La barra de arriba: plana sobre el hero y píldora de vidrio al bajar
  const barra = e("nav");
  if (barra) ScrollTrigger.create({ start: 60, end: "max", onToggle: (st) => barra.classList.toggle("p", st.isActive) });
  // Kori no aparece en el hero: la moneda de la ilustración es la que abre el círculo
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
    color: "#fff",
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
  const W = () => Math.min(940, window.innerWidth * 0.66);
  const H = () => Math.min(620, window.innerHeight * 0.74);
  // proporción de un teléfono de verdad (alto ≈ 2.1 veces el ancho): se ve alto y delgado, no una ventana angosta
  const PH = () => Math.min(780, window.innerHeight * 0.84);
  const PW = () => Math.max(318, PH() * 0.48);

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
  gsap.set(e("ficha"), { yPercent: 105 });
  gsap.set(todos("producto"), { flexBasis: "31.5%" });

  const tl = gsap.timeline({
    defaults: { ease: "power2.inOut" },
    scrollTrigger: { trigger: e("escenario"), start: "top top", end: "+=1216%", scrub: 0.5, pin: true, anticipatePin: 1, invalidateOnRefresh: true },
  });
  tl.addLabel("antes", 1.7).addLabel("comoFunciona", 7.7).addLabel("tienda", 6.6).addLabel("pedido", 11.8).addLabel("cuentas", 14.2);
  const nota = (nombre: string, tiempo: number, dx: number) => tl.fromTo(e(`co-${nombre}`), { autoAlpha: 0, x: dx }, { autoAlpha: 1, x: 0, duration: 0.45 }, tiempo);
  const fuera = (nombres: string[], tiempo: number) => tl.to(nombres.map((n) => e(`co-${n}`)), { autoAlpha: 0, duration: 0.3 }, tiempo);

  // 1. El hero se despide ordenado (todo sube y se va) y de un punto del hero nace un círculo que crece hasta cubrir toda la pantalla. Kori no viaja: aparece quieto en su rincón cuando el círculo ya llenó todo
  const lima = e("lima");
  const circulo = { r: 0 };
  const esc = e("escenario");
  // El círculo nace en un punto fijo arriba a la derecha (donde estaba la moneda)
  const origen = () => ({ x: (esc?.clientWidth ?? window.innerWidth) - 120, y: 190 });
  tl.to([e("l1"), e("l2"), e("l3"), e("hs"), e("hb")], { y: -50, autoAlpha: 0, stagger: 0.04, duration: 0.3, ease: "power2.in" }, 0.05)
    .to(
      circulo,
      {
        // Radio hasta la esquina más lejana de la moneda, para que el color llene toda la pantalla
        r: () => {
          const w = esc?.clientWidth ?? 0;
          const h = esc?.clientHeight ?? 0;
          const { x: ox, y: oy } = origen();
          return Math.hypot(Math.max(ox, w - ox), Math.max(oy, h - oy)) + 32;
        },
        duration: 1,
        ease: "power2.inOut",
        onUpdate: () => {
          if (!lima || !esc) return;
          const { x, y } = origen();
          lima.style.clipPath = `circle(${circulo.r}px at ${x}px ${y}px)`;
        },
      },
      0.4,
    );

  // 2. El problema: tres objetos de antes (un chat, una hoja de cuaderno, una nota) aparecen torcidos y, uno tras otro, giran para mostrar lo que hace Kora en su lugar
  const PAUSA = 1;
  // Solo las tarjetas de esta sección: la versión de celular repite los mismos data-e y se llevaba los primeros turnos del giro
  const dentro = (nombre: string) => Array.from(e("prob")?.querySelectorAll<HTMLElement>(`[data-e="${nombre}"]`) ?? []);
  const giros = dentro("giro");
  const filas = dentro("fila");
  const torcidas = [-3, 2, -1.5];
  tl.to(e("prob"), { autoAlpha: 1, duration: 0.3 }, 1.7)
    .fromTo(e("prob")?.querySelector("h2") ?? null, { autoAlpha: 0, y: 40 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power3.out" }, 1.8)
    .fromTo(filas, { autoAlpha: 0, y: 60, rotation: (i: number) => torcidas[i] * 2 }, { autoAlpha: 1, y: 0, rotation: (i: number) => torcidas[i], stagger: 0.14, duration: 0.5, ease: "power3.out" }, 2.1);
  giros.forEach((giro, i) => {
    const inicio = 2.7 + i * 0.75;
    tl.to(giro, { rotationY: 180, duration: 0.9, ease: "power3.inOut" }, inicio).to(filas[i], { rotation: 0, duration: 0.9 }, inicio);
  });

  // 3. El círculo se encoge hasta ser la ventana de la tienda
  tl.set(e("limawin"), { display: "block", clipPath: "inset(0px 0px 0px 0px round 0px)" }, 5.4)
    .set(e("lima"), { display: "none" }, 5.4)
    // El hero ya quedó tapado por la ventana: se esconde del todo, para que al final, cuando el fondo se funde, no se vea su fondo por detrás
    .set(e("hero"), { autoAlpha: 0 }, 6.3)
    .set(e("escenario"), { backgroundColor: "var(--color-noche-1)" }, 5.4)
    .to(e("fondo"), { autoAlpha: 1, duration: 0.6 }, 5.6)
    .to(e("prob"), { autoAlpha: 0, duration: 0.4 }, 5.4)
    .to(
      e("limawin"),
      { clipPath: () => `inset(${(window.innerHeight - H()) / 2}px ${(window.innerWidth - W()) / 2}px ${(window.innerHeight - H()) / 2}px ${(window.innerWidth - W()) / 2}px round 22px)`, duration: 1.1 },
      5.6,
    )
    .to(e("app"), { autoAlpha: 1, duration: 0.4 }, 6.3)
    .set(e("limawin"), { display: "none" }, 6.8);

  // 4. Tu tienda: el enlace se escribe y entran los productos
  const url = { p: 0 };
  tl.to(e("s1"), { autoAlpha: 1, duration: 0.4 }, 6.3)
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
  tl.to(e("app"), { width: PW, height: PH, borderRadius: 46, "--tel": 1, duration: 1 }, 9.2)
    .to(todos("producto"), { flexBasis: "47.5%", duration: 1 }, 9.2)
    .to(e("ficha"), { yPercent: 0, duration: 0.6 }, 10.3);
  nota("compran", 10.5, 24);
  nota("cobro", 10.8, -24);
  fuera(["compran", "cobro"], 11.6);

  // Los pasos 6 y 7 (pedido y cuentas) van más ligeros: tiempos y duraciones al 70 % de como se escribieron, y en cada uno solo brilla la tarjeta que cuenta el dato
  // a(x): cuándo empieza algo (el tramo arranca en 11.6); d(x): cuánto dura
  const a = gsap.utils.mapRange(11.6, 12.6, 11.6, 12.3);
  const d = gsap.utils.mapRange(0, 1, 0, 0.7);
  const brillo = (nombres: string[], opacidad: number, tiempo: number) => tl.to(nombres.map((n) => e(n)), { opacity: opacidad, duration: d(0.4) }, tiempo);

  // 6. El celular vuelve a ser panel: el pedido, sus abonos (el dato es el saldo en $0) y el seguimiento
  tl.to(e("ficha"), { yPercent: 105, duration: d(0.3) }, a(11.6))
    .to(e("s1"), { autoAlpha: 0, duration: d(0.4) }, a(11.8))
    .to(e("app"), { width: W, height: H, borderRadius: 14, "--tel": 0, duration: d(1) }, a(11.8))
    .add(() => poner("url", t.pedido.url), a(12.0))
    .to(e("s2"), { autoAlpha: 1, duration: d(0.4) }, a(12.4));
  nota("comprobante", a(12.6), -24);
  const abono = { v: 0 };
  const pagado = (v: number) => ped.total - gananciaEnElConteo(ped.abono1, Math.min(1, v)) - gananciaEnElConteo(ped.abono2, Math.max(0, v - 1));
  brillo(["c-productos", "c-envio"], 0.3, a(12.9));
  tl.to(e("abono1"), { autoAlpha: 1, duration: d(0.3) }, a(13))
    .to(e("abono2"), { autoAlpha: 1, duration: d(0.3) }, a(13.7))
    .to(e("barra"), { width: `${(ped.abono1 / ped.total) * 100}%`, duration: d(0.5) }, a(13))
    .to(e("barra"), { width: "100%", duration: d(0.5) }, a(13.7))
    // El saldo baja junto con cada abono y llega a $0 cuando el segundo termina de aparecer
    .to(abono, { v: 1, duration: d(0.3), ease: "none", onUpdate: () => poner("saldo", dolares(pagado(abono.v) as Centavos)) }, a(13))
    .to(abono, { v: 2, duration: d(0.3), ease: "none", onUpdate: () => poner("saldo", dolares(pagado(abono.v) as Centavos)) }, a(13.7));
  tl.fromTo(e("seguimiento"), { autoAlpha: 0, x: 70, rotation: 9 }, { autoAlpha: 1, x: 0, rotation: 3, duration: d(0.6) }, a(13.8));
  nota("seguimiento", a(14.2), 24);
  const avance = { v: 0 };
  tl.to(
    avance,
    {
      v: 1,
      duration: d(0.9),
      ease: "none",
      onUpdate: () => {
        const n = Math.floor(avance.v * 3.999);
        pasos.forEach((p) => p.classList.toggle("on", (pasosPor.get(p) ?? 0) <= n));
      },
    },
    a(14.2),
  );
  fuera(["comprobante", "seguimiento"], a(15.1));
  tl.to(e("seguimiento"), { autoAlpha: 0, x: 40, duration: d(0.4) }, a(15.1));

  // 7. Tus cuentas: el dato es lo que te queda del bolso (de $38 a $12); después, el mes y el balance
  tl.to(e("s2"), { autoAlpha: 0, duration: d(0.4) }, a(15.3))
    .add(() => poner("url", t.cuentas.url), a(15.5))
    .to(e("s3"), { autoAlpha: 1, duration: d(0.4) }, a(15.7))
    .fromTo(e("c-mes"), { opacity: 1 }, { opacity: 0.3, duration: d(0.3) }, a(15.7));
  const cuenta = { v: 0 };
  const segmentos = todos("seg");
  tl.to(
    cuenta,
    {
      v: 1,
      duration: d(1.1),
      ease: "none",
      onUpdate: () => {
        poner("ganancia", dolares((bolso.precio - gananciaEnElConteo((bolso.precio - bolso.ganancia) as Centavos, cuenta.v)) as Centavos));
        poner("ganancia-texto", cuenta.v >= 1 ? t.cuentas.teQueda : t.cuentas.precioVenta);
      },
    },
    a(16),
  );
  segmentos.forEach((s, i) => tl.fromTo(s, { width: 0 }, { width: `${s.dataset.w}`, duration: d(i === 0 ? 0.5 : 0.3) }, a([16, 16.5, 16.8][i])));
  tl.to(e("ganancia"), { color: "var(--color-turquesa-11)", duration: d(0.3) }, a(17));
  nota("costo", a(16.2), -24);
  brillo(["c-mes"], 1, a(17.1));
  brillo(["c-bolso"], 0.45, a(17.1));
  todos("barra-producto").forEach((b, i) => tl.fromTo(b, { width: 0 }, { width: `${b.dataset.w}`, duration: d(0.5) }, a(17.2 + i * 0.12)));
  tl.fromTo(todos("chip"), { autoAlpha: 0.3 }, { autoAlpha: 1, stagger: d(0.15), duration: d(0.3) }, a(18.1));
  nota("balance", a(18.4), 24);
  // Para soltar la escena sin corte: las notas se van y la cámara "entra" en la pantalla: el escritorio crece hasta llenar todo, se funde y el fondo se aclara al azul de lo que sigue
  fuera(["costo", "balance"], a(19));
  // La pantalla se agranda y se funde justo cuando termina el tramo (sin tiempo muerto), y el fondo ya es del color de "Y además": no queda un vacío antes de que entre
  tl.to(e("app"), { scale: 2.4, duration: 0.5, ease: "power2.in" }, a(19.1))
    .to(e("app"), { autoAlpha: 0, duration: 0.25, ease: "none" }, a(19.1) + 0.3)
    .to(e("seguimiento"), { autoAlpha: 0, scale: 1.3, duration: 0.3, ease: "power2.in" }, a(19.1))
    .to(e("fondo"), { autoAlpha: 0, duration: 0.3, ease: "none" }, a(19.1) + 0.3);

  // La última tarjeta termina de girar en 5.1 y se queda a la vista: todo lo que sigue (la ventana de la tienda y en adelante) arranca PAUSA después.
  // El largo del scroll (end del ScrollTrigger) es 65.9 % por unidad: (17.45 + PAUSA) × 65.9 ≈ 1216 %
  tl.shiftChildren(PAUSA, true, 5.4);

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
    vistas.como = x >= 6.6 + PAUSA;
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
    // La lista de espera se ancla y la barra se vuelve su papel: se va al final de ese tramo, donde el formulario ya está listo
    return fijo ? (id === "lista" ? fijo.end - 4 : fijo.start) : el.getBoundingClientRect().top + window.scrollY - 72;
  };
  const clic = (ev: Event) => {
    const enlace = (ev.target as HTMLElement).closest<HTMLAnchorElement>('.esc-nav .ls a, a[href="#lista"]');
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
