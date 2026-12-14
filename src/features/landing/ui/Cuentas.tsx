import { textos } from "@/lib/textos";
import { Deco } from "./Deco";
import { anton } from "./fuente";
import { TuVenta } from "./TuVenta";

const t = textos.landing.cuentas;

/**
 * Una sola venta, la blusa del hero: entra lo que se vendió y se le resta lo que costó y el envío.
 * El marcado es el final; `Animaciones` lo arma desde el principio con el scroll.
 */
export function Cuentas() {
  return (
    <section id="cuentas" className={`${anton.variable}`}>
      <Deco tipo="monedas" />
      {[1, 2, 3].map((n) => (
        <span key={n} className={`cv-moneda cv-m${n} flota`} aria-hidden="true">
          $
        </span>
      ))}
      <div>
        <h2>
          {t.titulo}
          <em>{t.remate}</em>
        </h2>
        <div className="cv-frases">
          {t.frases.map((frase) => (
            <p key={frase}>{frase}</p>
          ))}
        </div>
        <p className="cv-kori">{t.kori}</p>
        <TuVenta />
      </div>

      <div className="cv-foto">
        <div className="cv-marco">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/landing/hero/blusa.png" alt={t.producto} />
          <div className="cv-gana">
            <span>{t.rotulos.ganaste}</span>
            <b data-vendiste={t.rotulos.vendiste} data-quedan={t.rotulos.quedan} data-ganaste={t.rotulos.ganaste}>
              $5
            </b>
          </div>
        </div>
        {t.etiquetas.map((e) => (
          <div key={e.id} className={`cv-etq cv-${e.id}`}>
            {e.texto}
            <b>{e.monto}</b>
          </div>
        ))}
      </div>

      <div className="cv-der">
        <div className="cv-card cv-debe grano-fondo">
          <span>{t.debe.titulo}</span>
          <strong data-antes={t.debe.antes}>{t.debe.monto}</strong>
          <div className="cv-barra">
            <i />
          </div>
          <span data-antes={t.debe.abonado}>{t.debe.pagado}</span>
          <b className="cv-sello" aria-hidden="true">{t.debe.sello}</b>
        </div>
        <div className="cv-card cv-queda grano-fondo">
          <span>{t.queda.titulo}</span>
          <strong>{t.queda.monto}</strong>
          <span>{t.queda.texto}</span>
        </div>
      </div>
    </section>
  );
}
