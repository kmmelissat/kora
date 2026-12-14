import Link from "next/link";
import { textos } from "@/lib/textos";
import { BotonMonedas } from "./BotonMonedas";
import { Deco } from "./Deco";
import { anton } from "./fuente";
import { KoriVivo } from "./KoriVivo";

const t = textos.landing.cierre;
const pie = textos.landing.pie;

/** El llamado final, con Kori, y el pie de la página. */
export function Cierre({ entrada, empezar }: { entrada: "/inicio" | "/login"; empezar: string }) {
  return (
    <>
      <section id="cierre" className={`${anton.variable}`}>
      <Deco tipo="rayos" />
        <div className="cta">
          <div className="cta-texto">
            <h2>
              {t.titulo}
              <em>{t.remate}</em>
            </h2>
            <p>{t.texto}</p>
            <BotonMonedas href={entrada}>{empezar}</BotonMonedas>
            <small>{t.nota}</small>
          </div>
          <div className="cta-kori" aria-hidden="true">
            <span className="cta-globo">{t.globo}</span>
            <KoriVivo />
          </div>
        </div>
      </section>

      <footer className={anton.variable}>
        <div className="pie-arriba">
          <div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/kora/logo-blanco.svg" alt="Kora" />
            <p>{pie.lema}</p>
          </div>
          <nav aria-label={pie.producto.titulo}>
            <b>{pie.producto.titulo}</b>
            <a href="#como">{pie.producto.como}</a>
            <a href="#cuentas">{pie.producto.cuentas}</a>
            <a href="#precios">{pie.producto.precios}</a>
            <Link href="/marketplace">{pie.producto.marketplace}</Link>
          </nav>
          <nav aria-label={pie.cuenta.titulo}>
            <b>{pie.cuenta.titulo}</b>
            <Link href={entrada}>{empezar}</Link>
            <Link href="/login">{pie.cuenta.entrar}</Link>
            <a href={`mailto:${pie.correo}`}>{pie.cuenta.escribinos}</a>
          </nav>
          {/* Google pide que la portada enlace la política de privacidad (verificación de OAuth) */}
          <nav aria-label={pie.legal}>
            <b>{pie.legal}</b>
            <Link href="/privacidad">{textos.pie.privacidad}</Link>
            <Link href="/terminos">{textos.pie.terminos}</Link>
          </nav>
        </div>
        <small>{pie.beta}</small>
      </footer>
    </>
  );
}
