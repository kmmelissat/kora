import { textos } from "@/lib/textos";
import { anton } from "./fuente";

const t = textos.landing.enredo;

/** Lo que se le enreda a quien vende: se queda fijo mientras el hilo se desenreda (`hilo.ts`). Sin movimiento es una lista. */
export function Enredo() {
  return (
    <section id="enredo" className={anton.variable}>
      <div className="en-fijo">
        <svg className="en-hilo" aria-hidden="true">
          <path className="ca-borde" />
          <path className="ca-hilo" />
        </svg>
        <p className="en-antes">{t.antes}</p>
        <ul className="en-cosas">
          {t.cosas.map((cosa) => (
            <li key={cosa}>{cosa}</li>
          ))}
        </ul>
        <p className="en-despues">{t.despues}</p>
      </div>
    </section>
  );
}
