import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * El final de la portada (Secciones.tsx, `Cierre`): la barra de arriba crece hasta ser la tarjeta de la lista de espera, y de fondo se
 * aparece un fondo de olas que se agita donde pasa el cursor. No pinta nada del HTML: lee los `data-*`.
 */

/**
 * El fondo de olas (MicroSlats, en Secciones.tsx): aparece a medida que avanza `progreso.p` (0 a 1), el mismo avance con el que la barra
 * se vuelve tarjeta. No dibuja nada: solo regula la opacidad del contenedor `[data-fondo]`. Con `estatico` queda completo desde el inicio.
 */
export function fondoDeOlas(cierre: HTMLElement, estatico = false) {
  const fondo = cierre.querySelector<HTMLElement>("[data-fondo]");
  const progreso = { p: estatico ? 1 : 0 };
  if (!fondo) return { progreso, kill: () => {} };
  const pintar = () => void (fondo.style.opacity = String(Math.min(1, progreso.p)));
  pintar();
  if (estatico) return { progreso, kill: () => {} };
  gsap.ticker.add(pintar);
  return { progreso, kill: () => gsap.ticker.remove(pintar) };
}

/**
 * Escritorio con movimiento: la sección del cierre se ancla y la barra de arriba, sin moverse de su centro, se estira hacia abajo y a
 * los lados hasta tener el tamaño de la tarjeta; sigue oscura, la tarjeta real toma su lugar y su contenido entra por partes.
 * Mientras tanto el mosaico de píxeles se va armando (`progreso.p`).
 */
export function barraSeVuelveTarjeta(cierre: HTMLElement, progreso: { p: number }) {
  const original = document.querySelector<HTMLElement>('[data-e="nav"]');
  const caja = cierre.querySelector<HTMLElement>("[data-ticket]");
  const tarjeta = cierre.querySelector<HTMLElement>("[data-ticket-in]");
  if (!original || !caja || !tarjeta) return;

  // La que se estira es una copia de la barra (en pastilla, oculta hasta que el cierre se ancla): así la barra real, que arriba es plana y al bajar
  // una píldora de vidrio (movimientoEscenario.ts), no se queda con medidas de esta animación
  document.querySelectorAll(".esc-nav-clon").forEach((c) => c.remove());
  const barra = original.cloneNode(true) as HTMLElement;
  barra.removeAttribute("data-e");
  barra.setAttribute("aria-hidden", "true");
  barra.setAttribute("inert", "");
  barra.classList.add("p", "esc-nav-clon");
  document.body.appendChild(barra);

  const partes = Array.from(cierre.querySelectorAll<HTMLElement>("[data-card-item]"));
  const letras = Array.from(cierre.querySelectorAll<HTMLElement>("[data-letras] .lt"));
  const hijos = Array.from(barra.children);
  // Donde queda la tarjeta mientras la sección está anclada (arriba de la sección = arriba de la pantalla)
  const destino = () => {
    const s = cierre.getBoundingClientRect();
    const t = caja.getBoundingClientRect();
    return { y: t.top - s.top, w: t.width, h: tarjeta.offsetHeight };
  };

  gsap.set(tarjeta, { autoAlpha: 0 });
  gsap.set(partes, { autoAlpha: 0, y: 24 });
  gsap.set(letras, { yPercent: 120, rotate: () => gsap.utils.random(-18, 18) });
  gsap.set(barra, { maxWidth: "none" });

  // Antes de anclarse (la sección sube a la pantalla) el mosaico ya empieza a armarse, para que al llegar arriba no esté vacía
  const ENTRADA = 0.4;
  ScrollTrigger.create({
    trigger: cierre,
    start: "top bottom",
    end: "top top",
    refreshPriority: -1,
    onUpdate: (s) => {
      // Solo antes de anclarse: al llegar arriba (progress 1) el mosaico pasa a manos de la línea de tiempo de abajo
      if (s.progress < 1) progreso.p = ENTRADA * s.progress;
    },
  });
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: cierre, start: "top top", end: "+=100%", pin: true, scrub: 0.5, anticipatePin: 1, invalidateOnRefresh: true, refreshPriority: -1 },
  });
  // El mosaico sigue armándose durante todo el recorrido
  // Todo el relevo es corto y la tarjeta entra casi de inmediato: al llegar arriba no hay una pantalla vacía esperando
  // Un solo objeto: la barra (su copia) se estira hasta medir exactamente lo que mide la tarjeta, sin rebote ni sobrepaso. Recién cuando llegó
  // (MORPH), la tarjeta real toma su lugar con la misma medida y la copia se esconde: no hay dos cuadros a la vez. Después entra el contenido.
  const MORPH = 0.4;
  tl.fromTo(progreso, { p: ENTRADA }, { p: 1, duration: 0.5, immediateRender: false }, 0)
    // Los enlaces se funden rápido mientras la barra empieza a abrirse
    .to(hijos, { autoAlpha: 0, duration: 0.1, ease: "power1.out" }, 0)
    // Ancho, alto y posición viajan juntos y llegan a la vez
    .to(barra, { top: () => destino().y, width: () => destino().w, height: () => destino().h, borderRadius: 28, duration: MORPH, ease: "power3.inOut" }, 0)
    .set(tarjeta, { autoAlpha: 1 }, MORPH)
    .to(letras, { yPercent: 0, rotate: 0, duration: 0.14, ease: "back.out(1.8)", stagger: 0.008 }, MORPH)
    .to(partes, { autoAlpha: 1, y: 0, duration: 0.12, ease: "power2.out", stagger: 0.03 }, MORPH + 0.02)
    .to({}, { duration: 0.1 });
  // Mientras la animación corre, la copia se ve y la barra real se esconde; al volver arriba pasa lo contrario
  tl.eventCallback("onUpdate", () => {
    const activa = tl.progress() > 0;
    barra.classList.toggle("on", activa);
    barra.classList.toggle("fin", tl.time() >= MORPH);
    original.classList.toggle("en-cierre", activa);
  });
  return tl;
}
