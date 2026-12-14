"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { useRef } from "react";

gsap.registerPlugin(useGSAP);

/**
 * Kori del cierre (las piezas de public/kora/kori-saludo.svg): respira y parpadea, saluda al pasar por el botón
 * de su sección y festeja al tocarlo. Con "menos movimiento" se queda quieto.
 */
export function KoriVivo() {
  const raiz = useRef<SVGSVGElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia(raiz);
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const piso = "210 370";
        gsap.set(".k-mano", { svgOrigin: "124 182" });
        gsap.set(".k-todo", { svgOrigin: piso });
        gsap.set(".k-cuerpo", { svgOrigin: "210 345" });
        gsap.set(".k-ojo, .k-chispa", { transformOrigin: "50% 50%" });

        const vaiven = { ease: "sine.inOut", repeat: -1, yoyo: true };
        const reposo = gsap.timeline().to(".k-cuerpo", { y: 6, duration: 1.5, ...vaiven }, 0).to(".k-mano", { rotation: -4, duration: 1.5, ...vaiven }, 0);
        gsap.timeline({ repeat: -1, repeatDelay: 2.8 }).to(".k-ojo", { scaleY: 0.1, duration: 0.09, repeat: 1, yoyo: true });

        const saludo = gsap
          .timeline({ paused: true, repeat: -1 })
          .fromTo(".k-mano", { rotation: -17 }, { rotation: 14, duration: 0.2, ease: "sine.inOut", repeat: 3, yoyo: true, immediateRender: false })
          .to(".k-chispa", { scale: 1.35, duration: 0.4, ease: "sine.inOut", repeat: 1, yoyo: true }, 0);

        const festejo = gsap
          .timeline({ paused: true })
          .to(".k-todo", { scaleX: 1.12, scaleY: 0.86, duration: 0.13 })
          .to(".k-todo", { y: -55, scaleX: 0.93, scaleY: 1.08, duration: 0.3, ease: "power2.out" })
          .to(".k-mano", { rotation: 34, duration: 0.25 }, "<")
          .to(".k-chispa", { scale: 1.6, rotation: 360, duration: 0.5 }, "<")
          .to(".k-todo", { y: 0, duration: 0.26, ease: "power2.in" }, 0.43)
          .to(".k-todo", { scaleX: 1.1, scaleY: 0.88, duration: 0.08 })
          .to(".k-todo", { scaleX: 1, scaleY: 1, duration: 0.4, ease: "elastic.out(1,.4)" })
          .to(".k-mano", { rotation: 0, duration: 0.3 }, "<")
          .to(".k-chispa", { scale: 1, duration: 0.3 }, "<");

        const saludar = () => {
          reposo.pause();
          saludo.restart();
        };
        const descansar = () => {
          saludo.pause();
          gsap.to(".k-mano", { rotation: 0, duration: 0.25 });
          gsap.to(".k-chispa", { scale: 1, duration: 0.25, onComplete: () => void reposo.restart() });
        };
        const festejar = () => {
          saludo.pause();
          festejo.restart();
        };

        const svg = raiz.current!;
        const blancos = [...(svg.closest("section")?.querySelectorAll<HTMLElement>(".btn") ?? []), svg];
        const escuchas = [["pointerenter", saludar], ["focus", saludar], ["pointerleave", descansar], ["blur", descansar], ["click", festejar]] as const;
        blancos.forEach((el) => escuchas.forEach(([evento, f]) => el.addEventListener(evento, f)));
        return () => blancos.forEach((el) => escuchas.forEach(([evento, f]) => el.removeEventListener(evento, f)));
      });
    },
    { scope: raiz },
  );

  return (
    <svg ref={raiz} className="kori-vivo" viewBox="0 0 420 420" fill="none" aria-hidden="true">
      <g className="k-todo">
        <g className="k-patas">
          <path d="M184 277C184 299 177.667 321.667 165 345M247 274C246.333 299.333 251 323 261 345" strokeWidth="17" strokeLinecap="round" stroke="#0E1F2B"/>
          <path d="M154.129 370.754C172.675 367.816 186.309 356.591 184.581 345.681C182.853 334.772 166.418 328.309 147.871 331.246C129.325 334.184 115.691 345.409 117.418 356.319C119.146 367.229 135.582 373.691 154.129 370.754Z" fill="#0E1F2B"/>
          <path d="M271.216 370.805C289.811 373.419 306.132 366.67 307.669 355.732C309.206 344.794 295.378 333.808 276.783 331.195C258.188 328.581 241.868 335.33 240.331 346.268C238.794 357.206 252.622 368.192 271.216 370.805Z" fill="#0E1F2B"/>
        </g>
        <g className="k-cuerpo">
          <g className="k-mano">
            <path d="M124 182C93 181 72 156 65 128" strokeWidth="17" strokeLinecap="round" stroke="#0E1F2B"/>
            <path d="M65.9999 139C53.9999 140 43.9999 132 38.9999 120C34.9999 110 29.9999 91 35.9999 88C40.9999 85 43.9999 93 46.9999 99C44.9999 87 40.9999 69 47.9999 68C54.9999 66 54.9999 83 58.9999 94C58.9999 80 55.9999 62 63.9999 62C71.9999 62 68.9999 83 71.9999 96C73.9999 89 75.9999 77 81.9999 79C89.9999 82 79.9999 104 80.9999 108C86.9999 104 90.9999 93 97.9999 97C106 103 93.9999 118 85.9999 128C79.9999 135 73.9999 139 65.9999 139Z" fill="#0E1F2B"/>
          </g>
          <path d="M324 179C343 180 371 196 369 211C368 223 354 232 337 236" strokeWidth="16" strokeLinecap="round" stroke="#0E1F2B"/>
          <path d="M209 64L238 66C294 67 333 117 332 178C331 239 290 287 237 287L206 285C152 284 112 235 113 174C114 112 155 64 209 64Z" fill="#C8F169" strokeWidth="5.5" strokeLinejoin="round" stroke="#0E1F2B"/>
          <path d="M244 78L277 79M263 94L296 95M277 112L310 113M286 132L321 133M292 153L328 154M294 175L331 176M292 197L329 198M286 218L324 219M278 238L315 239M265 256L302 257M246 273L282 274" strokeWidth="4.5" strokeLinecap="round" stroke="#0E1F2B"/>
          <path d="M206 285C258.467 285 301 235.527 301 174.5C301 113.473 258.467 64 206 64C153.533 64 111 113.473 111 174.5C111 235.527 153.533 285 206 285Z" fill="#C8F169" strokeWidth="5.5" stroke="#0E1F2B"/>
          <path d="M285.5 175C285.5 226.362 249.907 268 206 268C162.093 268 126.5 226.362 126.5 175C126.5 123.638 162.093 82 206 82C249.907 82 285.5 123.638 285.5 175Z" strokeWidth="4" stroke="#0E1F2B"/>
          <g className="k-ojo">
            <path d="M154 149C152 145 155 141 159 142C170 144 181 151 185 161C185.667 163.667 184.667 165.667 182 167C171 164 164 166 156 172C151 176 147 169 151 165C155.667 160.333 162.333 157.667 171 157C167.667 153.667 162 151 154 149Z" fill="#0E1F2B"/>
          </g>
          <g className="k-ojo">
            <path d="M237 127C237.667 123.667 238.667 123.667 240 127C243 141 247 147 260 151C263.333 152.333 263.333 153.667 260 155C247 159 243 165 240 178C238.667 182 237.333 182 236 178C233 165 229 160 215 156C212.333 154.667 212.667 153.333 216 152C229 148 233 142 237 127Z" fill="#0E1F2B"/>
          </g>
          <path d="M164 189C187 192 213 188 230 183C234.667 181.667 236.667 183.667 236 189C234 212 215 231 193 229C177 229 167 216 161 197C159 191 160 188.333 164 189Z" fill="#0E1F2B"/>
          <path d="M169 196C189 198 211 195 228 190C222 203 189 212 169 196Z" fill="white"/>
          <path d="M346 230C348 237 341 245 333 249C325 254 314 252 311 244C308 239 310 232 314 228C309 226 309 221 313 218C320 214 327 221 331 223C336 222 343 223 346 230Z" fill="#0E1F2B"/>
          <g className="k-chispa">
            <path d="M122 41C122.667 38.3333 123.667 38.3333 125 41C128 50 131 53 139 56C141.667 57.3333 141.667 58.6667 139 60C131 63 128 66 125 75C123.667 77.6667 122.667 77.6667 122 75C119 66 116 63 108 60C105.333 58.6667 105.333 57.3333 108 56C116 53 119 50 122 41Z" fill="#5B3DF5"/>
          </g>
          <g className="k-chispa">
            <path d="M30 137C32.6667 143.667 36.6667 149 42 153M26 152C28 156.667 31 160.667 35 164" strokeWidth="5.5" strokeLinecap="round" stroke="#5B3DF5"/>
          </g>
        </g>
      </g>
    </svg>
  );
}
