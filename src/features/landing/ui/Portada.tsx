import Link from "next/link";
import type { CSSProperties } from "react";
import { textos } from "@/lib/textos";
import { Animaciones } from "./Animaciones";
import { Como } from "./Como";
import { anton } from "./fuente";
import { Hero } from "./Hero";
import { Kori } from "./Kori";
import { Mercado } from "./Mercado";
import "./landing.css";

const t = textos.landing;
const MONEDAS = Array.from({ length: 26 }, (_, i) => (i * 37) % 96);

function Arte({ archivo, alt = "", ...props }: { archivo: string; alt?: string; id?: string; className?: string; style?: CSSProperties }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`/kora/${archivo}.svg`} alt={alt} {...props} />;
}

export function Portada({ conSesion }: { conSesion: boolean }) {
  const entrada = conSesion ? "/inicio" : "/login";
  const empezar = conSesion ? t.irAlPanel : t.empezar;
  const { debe, balance } = t.cuentas;

  return (
    <main>
      <Hero conSesion={conSesion} />
      <Animaciones>
        <Como />

        <section id="cuentas" className={anton.variable}>
          <h2>{t.cuentas.titulo}</h2>
          <div className="bento">
            <div className="b grano-fondo debe">
              <h3>{debe.titulo}</h3>
              <div className="hoja">
                <p className="par">
                  <b>{debe.pedido}</b>
                  <span className="debe-pill" data-luego={debe.pagado.pill}>{debe.pill}</span>
                </p>
                <p className="gris">{debe.detalle}</p>
                <div className="abonado">
                  <i />
                </div>
                <p className="par">
                  <b data-luego={debe.pagado.abono}>{debe.abono}</b>
                  <span className="gris" data-luego={debe.pagado.falta}>{debe.falta}</span>
                </p>
              </div>
            </div>
            <div className="b grano-fondo saldo">
              <h3>{balance.titulo}</h3>
              <div className="hoja">
                {balance.renglones.map((r) => (
                  <p key={r.nombre} className="par">
                    <span className="gris">{r.nombre}</span>
                    <b data-luego={r.luego}>{r.valor}</b>
                  </p>
                ))}
                <p className="par total">
                  <b>{balance.total}</b>
                  <span className="big" data-n={balance.monto} data-signo="$">
                    ${balance.monto.toLocaleString("en-US")}
                  </span>
                </p>
              </div>
            </div>
            <span className="moneda" aria-hidden="true">{debe.pagado.moneda}</span>
          </div>
          <p className="caja-nota">{t.cuentas.caja}</p>
        </section>

        <Mercado />

        <Kori />

        <section id="precios">
          <h2>{t.precios.titulo}</h2>
          <p>{t.precios.texto}</p>
          <ul className="planes">
            {t.precios.planes.map((p) => (
              <li key={p.nombre}>
                {p.nombre}{" "}
                <b data-n={p.precio.slice(1)} data-signo="$">
                  {p.precio}
                </b>
                {p.mensual && ` ${t.precios.porMes}`}
              </li>
            ))}
          </ul>
        </section>

        <section>
          <h2 style={{ marginBottom: 30 }}>{t.preguntas.titulo}</h2>
          {t.preguntas.items.map((q) => (
            <details key={q.p}>
              <summary>{q.p}</summary>
              {q.r}
            </details>
          ))}
        </section>

        <section id="cierre">
          <div className="grano" />
          {MONEDAS.map((left, i) => (
            <div key={i} className="lluvia" aria-hidden="true" style={{ left: `${left}%`, visibility: "hidden" }}>$</div>
          ))}
          <Arte archivo="kori-corriendo-chispas" id="corre" style={{ height: 160 }} />
          <h2>{t.cierre.titulo}</h2>
          <p style={{ fontSize: 21 }}>{t.cierre.texto}</p>
          <Link href={entrada} className="btn iman">{empezar}</Link>
        </section>
      {/* Google pide que la portada enlace la política de privacidad (verificación de OAuth) */}
      <footer>
        <span>{t.pie.beta}</span>
        <a href={`mailto:${t.pie.correo}`}>{t.pie.correo}</a>
        <Link href="/privacidad">{textos.pie.privacidad}</Link>
        <Link href="/terminos">{textos.pie.terminos}</Link>
      </footer>
      </Animaciones>
    </main>
  );
}
