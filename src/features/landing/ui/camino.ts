/**
 * El hilo de la landing: sale del enredo (`hilo.ts`) y llega al botón final. Es un solo trazo sobre toda la página,
 * así no se corta entre secciones; para no tapar texto baja por los márgenes y cruza en el aire de arriba de cada una.
 */
export const DER = 0.93;
const IZQ = 1 - DER;

/** Por qué margen baja en cada sección, en el orden de la página. */
const BAJA: [string, number][] = [
  ["#cuentas", IZQ],
  ["#pila", DER],
  ["#precios", IZQ],
  ["#mercado", DER],
  ["#preguntas", IZQ],
];

const SVG = "http://www.w3.org/2000/svg";

function lugar(el: HTMLElement, raiz: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let e: HTMLElement | null = el; e && e !== raiz; e = e.offsetParent as HTMLElement | null) {
    x += e.offsetLeft;
    y += e.offsetTop;
  }
  return { x, y, w: el.offsetWidth, h: el.offsetHeight };
}

function trazar(raiz: HTMLElement) {
  const w = raiz.clientWidth;
  const uno = (s: string) => raiz.querySelector<HTMLElement>(s)!;
  const amplitud = w >= 900 ? Math.min(28, w * 0.02) : 6;
  const enredo = uno("#enredo");
  // Donde queda el final del enredo cuando su pantalla se suelta.
  let y = lugar(enredo, raiz).y + enredo.offsetHeight - parseFloat(getComputedStyle(enredo).paddingBottom);
  let x = w * DER;
  let d = `M${x},${y}`;

  for (const [selector, margen] of BAJA) {
    const s = lugar(uno(selector), raiz);
    const nuevo = w * margen;
    const cruce = s.y + 56;
    // Sigue derecho hasta la sección, cruza y baja ondeando.
    d += ` C${x},${cruce} ${nuevo},${y} ${nuevo},${cruce + 56}`;
    x = nuevo;
    const desde = cruce + 56;
    const hasta = s.y + s.h - 60;
    const ondas = Math.max(1, Math.round((hasta - desde) / 380));
    const paso = (hasta - desde) / ondas;
    for (let i = 0; i < ondas; i++) {
      const lado = i % 2 ? -amplitud : amplitud;
      d += ` C${x + lado},${desde + paso * (i + 0.3)} ${x + lado},${desde + paso * (i + 0.7)} ${x},${desde + paso * (i + 1)}`;
    }
    y = hasta;
  }

  // Al final rodea el botón.
  const b = lugar(uno("#cierre .btn"), raiz);
  const cx = b.x + b.w / 2;
  const cy = b.y + b.h / 2;
  const rx = b.w / 2 + 16;
  const ry = b.h / 2 + 12;
  d += ` C${x},${y + 90} ${w * IZQ},${cy - 120} ${w * IZQ},${cy - 40} Q${w * IZQ},${cy} ${cx - rx},${cy}`;
  d += ` C${cx - rx},${cy + ry * 1.3} ${cx + rx},${cy + ry * 1.3} ${cx + rx},${cy} C${cx + rx},${cy - ry * 1.3} ${cx - rx},${cy - ry * 1.3} ${cx - rx + 8},${cy + 10}`;
  return d;
}

/** Cuelga el hilo, sin dibujar. `avanzar(y)` lo dibuja hasta esa altura de la página. */
export function armarCamino(raiz: HTMLElement) {
  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("class", "camino");
  svg.setAttribute("aria-hidden", "true");
  const trazos = ["ca-borde", "ca-hilo"].map((clase) => {
    const path = document.createElementNS(SVG, "path");
    path.setAttribute("class", clase);
    path.setAttribute("pathLength", "1");
    svg.append(path);
    return path;
  });
  raiz.append(svg);

  // Para cada largo del trazo, lo más abajo que ha llegado: así la punta sigue al scroll aun al rodear el botón.
  const MUESTRAS = 1200;
  let mapa: number[] = [];
  let alto = 0;
  const avanzar = (y: number) => {
    alto = y;
    const i = mapa.findLastIndex((m) => m <= y);
    const parte = i < 0 ? 0 : i / MUESTRAS;
    for (const t of trazos) {
      t.style.strokeDashoffset = String(1 - parte);
      t.style.visibility = parte ? "" : "hidden";
    }
  };
  const pintar = () => {
    const d = trazar(raiz);
    for (const t of trazos) t.setAttribute("d", d);
    const largo = trazos[1].getTotalLength();
    let max = -Infinity;
    mapa = Array.from({ length: MUESTRAS + 1 }, (_, i) => (max = Math.max(max, trazos[1].getPointAtLength((largo * i) / MUESTRAS).y)));
    avanzar(alto);
  };
  pintar();
  return { pintar, avanzar, limpiar: () => svg.remove() };
}
