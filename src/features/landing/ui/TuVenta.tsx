"use client";

import NumberFlow from "@number-flow/react";
import { useState } from "react";
import { textos } from "@/lib/textos";

const t = textos.landing.cuentas.tuya;

/** La misma resta con los números de quien mira. Va aparte del ejemplo, que lo escribe `Animaciones`. */
export function TuVenta() {
  const [valores, setValores] = useState<number[]>(t.campos.map((c) => c.inicial));
  const [precio, costo, envio] = valores;
  const queda = precio - costo - envio;

  return (
    <div className="tv">
      <p className="tv-titulo">{t.titulo}</p>
      {t.campos.map((campo, i) => (
        <label key={campo.nombre}>
          <span>
            {campo.nombre}
            <b>${valores[i]}</b>
          </span>
          <input type="range" min={0} max={campo.tope} value={valores[i]} onChange={(e) => setValores(valores.with(i, Number(e.target.value)))} />
        </label>
      ))}
      <p className="tv-total" data-pierde={queda <= 0 || undefined} aria-live="polite">
        {queda < 0 ? t.pierde : queda === 0 ? t.tablas : t.gana}
        <NumberFlow value={queda} locales="en-US" format={{ style: "currency", currency: "USD", maximumFractionDigits: 0 }} />
      </p>
    </div>
  );
}
