import Image from "next/image";
import { textos } from "@/lib/textos";

const m = textos.landing.escenario.mas;

/**
 * "Y además": lo demás que hace Kora, en paneles de colores. En escritorio con movimiento el riel se desplaza de lado al bajar
 * (movimientoEscenario.ts); en celular se desliza con el dedo.
 */
export function Mas() {
  return (
    <section data-e="mas" id="mas" className="esc esc-mas" aria-label={m.titulo}>
      <h2 className="esc-cal">{m.titulo}</h2>
      <div data-e="riel" className="esc-rail">
        {m.paneles.map((p, i) => (
          <article key={p.titulo} data-e="panel" className={`esc-pn ${p.color}`}>
            {p.color === "noche" && <Image src="/kora/kori-senala.svg" alt="" width={76} height={76} className="k" />}
            <span className="n">{String(i + 1).padStart(2, "0")}</span>
            <div>
              <h3 className="esc-cal">
                {p.titulo}
                {"pronto" in p && <span className="esc-soon">{p.pronto}</span>}
              </h3>
              <p>{p.texto}</p>
            </div>
            <div className="esc-mini">
              {p.filas.map(([rotulo, valor]) => (
                <div key={rotulo}>
                  <span>{rotulo}</span>
                  <b>{valor}</b>
                </div>
              ))}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

/** Una frase que se va oscureciendo palabra por palabra al bajar (el movimiento la parte en palabras). */
export function Frase() {
  return (
    <section className="esc-frase">
      <p data-e="frase">{textos.landing.escenario.frase}</p>
    </section>
  );
}
