import gsap from "gsap";

/**
 * El paso del hero a "Cómo funciona" (solo escritorio): el teléfono de la vendedora se despega de su mano y se vuelve
 * el de la sección. El hero se queda fijo detrás y la sección, encima y transparente, pinta lo que va saliendo.
 * Las medidas de la mano son fracciones del ancho de la foto (`vendedora.png`); si cambia la foto, cambian.
 */
const MANO = { x: 0.874, y: 0.516, largo: 0.234, giro: 20 };

const mezcla = (a: number, b: number, t: number) => a + (b - a) * t;
const tramo = (p: number, desde: number, hasta: number) => {
  const t = Math.min(1, Math.max(0, (p - desde) / (hasta - desde)));
  return t * t * (3 - 2 * t);
};

export function armarPuente(seccion: HTMLElement) {
  const hero = document.querySelector<HTMLElement>('[data-anim="mosaico"]')!.closest("section")!;
  const foto = hero.querySelector<HTMLElement>('[data-anim="foto"]')!.parentElement!;
  const tarjeta = hero.querySelector<HTMLElement>('img[src*="blusa"]')!.closest<HTMLElement>('[data-anim="pieza"]')!;
  const uno = (s: string) => seccion.querySelector<HTMLElement>(s)!;
  const [tel, escenario, inunda, dedos, vuela] = [".movil", ".escenario", ".inunda", ".dedos", ".vuela"].map(uno);
  // La blusa está en un solo lugar a la vez: en su tarjeta del hero, volando o ya en la pantalla.
  const origen = tarjeta.querySelector<HTMLElement>('img[src*="blusa"]')!;
  const hueco = uno(".visor .toma");
  const destino = hueco.querySelector<HTMLElement>("img")!;
  const textos = seccion.querySelectorAll("h2, .palabras, .pasos, .avance");

  const landing = seccion.closest(".lp")!;
  seccion.classList.add("puente");
  landing.classList.add("con-puente");
  hero.style.position = "sticky";
  hero.style.top = "0";

  const pintar = (p: number) => {
    // El hero y la sección ocupan la misma pantalla: lo medido dentro del hero vale acá.
    const base = hero.getBoundingClientRect();
    const rel = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - base.left, y: r.top - base.top, w: r.width, h: r.height };
    };
    const f = rel(foto);
    const e = rel(escenario);
    const centro = { x: e.x + e.w / 2, y: e.y + e.h / 2 };
    const mano = { x: f.x + f.w * MANO.x, y: f.y + f.w * MANO.y };
    const sube = tramo(p, 0.04, 0.8);
    const inundado = tramo(p, 0.15, 0.8);
    const chico = (f.w * MANO.largo) / tel.offsetHeight;
    const escala = mezcla(chico, 1, sube);

    gsap.set(tel, {
      autoAlpha: tramo(p, 0.002, 0.04),
      x: (mano.x - centro.x) * (1 - sube),
      y: (mano.y - centro.y) * (1 - sube) - Math.sin(sube * Math.PI) * 110,
      scaleX: escala,
      scaleY: escala,
      scaleZ: escala,
      rotation: MANO.giro * (1 - sube),
      // Arranca de espaldas (las cámaras) y termina como la sección lo espera.
      rotationY: mezcla(-540, -24, sube),
      rotationX: 6 * sube,
    });
    Object.assign(dedos.style, { left: `${f.x}px`, top: `${f.y}px`, width: `${f.w}px`, height: `${f.h}px`, opacity: String(tramo(p, 0.002, 0.04) * (1 - tramo(p, 0.08, 0.2))) });

    // La blusa sale de su tarjeta y se mete a la pantalla.
    const t = rel(tarjeta);
    const v = tramo(p, 0.15, 0.85);
    // Dónde queda el marco dentro del teléfono (sin contar los giros), y cuánto lo angosta el giro final.
    let x = 0;
    let y = 0;
    for (let el: HTMLElement | null = hueco; el && el !== tel; el = el.offsetParent as HTMLElement | null) {
      x += el.offsetLeft + el.clientLeft;
      y += el.offsetTop + el.clientTop;
    }
    const giro = Math.cos((24 * Math.PI) / 180);
    const meta = {
      w: hueco.offsetWidth * giro,
      h: hueco.offsetHeight,
      x: centro.x + (x - tel.offsetWidth / 2) * giro,
      y: centro.y + y - tel.offsetHeight / 2,
    };
    const enVuelo = p > 0.02 && p < 0.9;
    Object.assign(vuela.style, {
      width: `${mezcla(t.w, meta.w, v)}px`,
      height: `${mezcla(t.h, meta.h, v)}px`,
      visibility: enVuelo ? "visible" : "hidden",
      transform: `translate(${mezcla(t.x, meta.x, v)}px, ${mezcla(t.y, meta.y, v) - Math.sin(v * Math.PI) * 200}px) rotate(${Math.sin(v * Math.PI) * -18}deg)`,
    });
    origen.style.visibility = p > 0.02 ? "hidden" : "";
    destino.style.visibility = p < 0.9 ? "hidden" : "";

    inunda.style.clipPath = inundado < 1 ? `circle(${inundado * 150}% at ${f.x + f.w / 2}px ${f.y + f.h / 2}px)` : "none";
    gsap.set(textos, { opacity: tramo(p, 0.75, 1) });
    seccion.classList.toggle("entrando", p < 0.8);
    seccion.style.pointerEvents = p < 0.5 ? "none" : "";
    hero.style.visibility = p < 1 ? "" : "hidden";
  };

  return {
    pintar,
    limpiar: () => {
      seccion.classList.remove("puente", "entrando");
      landing.classList.remove("con-puente");
      seccion.style.pointerEvents = "";
      hero.style.position = hero.style.top = hero.style.visibility = "";
      inunda.style.clipPath = origen.style.visibility = destino.style.visibility = "";
      gsap.set([tel, ...textos], { clearProps: "all" });
    },
  };
}
