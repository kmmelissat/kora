import { Fragment, type CSSProperties } from "react";
import { textos } from "@/lib/textos";
import { anton } from "./fuente";
import { PantallaCobros, PantallaEnvio, PantallaGanancia, PantallaKori, PantallaProducto, PantallaVender } from "./Pantallas";
import { TiendaDemo } from "./TiendaDemo";

const t = textos.landing.pila;

/** Una pantalla de cada cosa, en el mismo orden que las tarjetas. */
const VISTAS = [
  <TiendaDemo key="tienda" />,
  <PantallaProducto key="productos" />,
  <PantallaCobros key="cobros" />,
  <PantallaEnvio key="envios" />,
  <PantallaVender key="persona" />,
  <PantallaGanancia key="cuentas" />,
  <PantallaKori key="kori" />,
];

/** Todo lo que hace, en carpetas que se archivan una sobre otra. Cada pestaña lleva a la suya. */
export function Pila() {
  return (
    <section id="pila" className={anton.variable}>
      <h2 className="titulo">
        {t.titulo} <em>{t.remate}</em>
      </h2>
      <div className="pi-archivo" aria-label={t.carpetas}>
        {t.tarjetas.map((c, i) => (
          <Fragment key={c.id}>
            {/* Marca el lugar de la carpeta: ella, al quedar fija, ya no sirve de destino */}
            <span id={`f-${c.id}`} className="pi-marca" style={{ "--i": i } as CSSProperties} />
            <article className="pi-carpeta" style={{ "--i": i } as CSSProperties}>
              <a href={`#f-${c.id}`} className="pi-pestana">
                {c.pestana}
              </a>
              <div className="pi-carta">
                <div>
                  <h3>{c.titulo}</h3>
                  <p>{c.texto}</p>
                  <ul>
                    {c.puntos.map((punto) => (
                      <li key={punto}>{punto}</li>
                    ))}
                  </ul>
                </div>
                {/* La de la tienda se puede tocar: las demás son solo dibujo */}
                <div className="pi-vista" aria-hidden={i > 0}>
                  {VISTAS[i]}
                </div>
              </div>
            </article>
          </Fragment>
        ))}
      </div>
    </section>
  );
}
