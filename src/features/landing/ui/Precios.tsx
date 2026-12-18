"use client";

import Link from "next/link";
import { useState } from "react";
import { textos } from "@/lib/textos";
import { Deco } from "./Deco";
import { anton, caveat } from "./fuente";
import { Rodillo } from "./Rodillo";
import { formatearDolaresSueltos } from "@/lib/formato";
import { ahorroAnual, dolaresDelPlan, mensualDelAnual } from "../precios";

const t = textos.landing.precios;
const pesos = formatearDolaresSueltos;
const centavos = (v: number) => (v % 1 ? 2 : 0);

/** Los tres planes. La entrada la mueve `Animaciones`; al cambiar a anual ruedan los números y sale el ahorro. */
export function Precios({ entrada, empezar }: { entrada: "/inicio" | "/login"; empezar: string }) {
  const [anual, setAnual] = useState(false);
  return (
    <section id="precios" className={`${anton.variable} ${caveat.variable}`}>
      <Deco tipo="codigo" />
      <h2 className="titulo">
        {t.titulo} <em>{t.remate}</em>
      </h2>
      <p>{t.texto}</p>
      <div className="periodo" role="group" aria-label={t.periodo}>
        {[false, true].map((esAnual) => (
          <button
            key={String(esAnual)}
            type="button"
            aria-pressed={anual === esAnual}
            onClick={() => setAnual(esAnual)}
          >
            {esAnual ? t.anual : t.mensual}
          </button>
        ))}
      </div>
      <div className="tres">
        {t.planes.map((p) => {
          const precio = anual ? p.anual : p.mensual;
          return (
            <div key={p.nombre} className="plan-card grano-fondo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {p.recomendado && <img src="/kora/kori-moneda.svg" alt="" className="asoma flota" />}
              {p.recomendado && <span className="recomendado">{t.recomendado}</span>}
              <h3>{p.nombre}</h3>
              <p>{p.lema}</p>
              <div className="cifra-fila">
                <p className="cifra">
                  <Rodillo texto={pesos(precio, centavos(precio))} />
                  {precio > 0 && <small>{anual ? t.porAnio : t.porMes}</small>}
                </p>
                {anual && p.mensual > 0 && (
                  <span className="ahorro">
                    <svg viewBox="0 0 160 60" preserveAspectRatio="none" aria-hidden="true">
                      <path pathLength="1" d="M22 12C60 2 128 4 148 17c16 12-2 31-40 37-40 6-92 2-101-15C0 24 24 9 74 7c22-1 42 1 56 6" />
                    </svg>
                    {t.ahorro(dolaresDelPlan(ahorroAnual(p)))}
                  </span>
                )}
              </div>
              <p className="luego">{!precio ? t.paraSiempre : anual ? t.equivale(dolaresDelPlan(mensualDelAnual(p))) : t.despues(p.despues)}</p>
              <ul>
                {p.lista.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <Link href={entrada} className="btn">
                {empezar}
              </Link>
            </div>
          );
        })}
      </div>
      <p className="nota">{t.nota}</p>
    </section>
  );
}
