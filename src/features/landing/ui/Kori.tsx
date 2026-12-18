import Image from "next/image";
import { textos } from "@/lib/textos";
import { anton } from "./fuente";
import { formatearDolaresSueltos } from "@/lib/formato";

const t = textos.landing.kori;
const pesos = (monto: number) => (monto < 0 ? "−" : "+") + formatearDolaresSueltos(Math.abs(monto));

/** Kori: lo que se le escribe cae como un renglón en las cuentas del día. `Animaciones` lo cuenta paso a paso. */
export function Kori() {
  const total = t.anotado.reduce((suma, r) => suma + r.monto, 0);
  return (
    <section id="kori" className={anton.variable}>
      <div>
        <h2>
          {t.titulo}
          <br />
          {t.remate}
        </h2>
        <div className="barra-kori" aria-hidden="true">
          <Image src="/kora/kori-saludo.svg" alt="" width={48} height={48} unoptimized />
          <span className="escrito" />
          <i>↑</i>
        </div>
        <p>{t.texto}</p>
      </div>
      <div className="libreta">
        <header>
          <span>{t.hoy}</span>
          <b className="hoy">${total}</b>
        </header>
        <ul>
          {/* Lo más nuevo, arriba */}
          {[...t.anotado].reverse().map((r) => (
            <li key={r.tu} data-tu={r.tu} data-monto={r.monto}>
              <u style={{ background: r.color }}>{r.icono}</u>
              <div>
                <b>{r.tipo}</b>
                <small>{r.detalle}</small>
              </div>
              <strong>{pesos(r.monto)}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
