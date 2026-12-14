import { textos } from "@/lib/textos";
import { Deco } from "./Deco";
import { anton } from "./fuente";

const t = textos.landing.preguntas;

export function Preguntas() {
  return (
    <section id="preguntas" className={`${anton.variable}`}>
      <Deco tipo="dudas" />
      <div>
        <h2 className="titulo">
          {t.titulo} <em>{t.remate}</em>
        </h2>
        <p className="otra">
          {t.otra} <a href={`mailto:${textos.landing.pie.correo}`}>{t.escribinos}</a>
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kora/kori-senala.svg" alt="" className="senala flota" />
      </div>
      <div>
        {t.items.map((q) => (
          <details key={q.p} name="preguntas">
            <summary>{q.p}</summary>
            <p>{q.r}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
