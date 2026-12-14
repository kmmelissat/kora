"use client";

import { useState } from "react";
import { textos } from "@/lib/textos";
import { landingPantallas } from "@/lib/textos/landingPantallas";
import { Pantalla } from "./Pantallas";

const t = textos.landing.pila.vistas.tienda;
const p = landingPantallas.tienda;

/** La tienda de muestra de la primera carpeta: se elige la talla y "Apartar" cae como un sello. */
export function TiendaDemo() {
  const [talla, setTalla] = useState<string>(t.tallas[1]);
  const [apartada, setApartada] = useState(false);

  return (
    <div className="pk-tienda">
    <Pantalla titulo={p.nombre} nota={p.carrito}>
      <p className="pi-pieza pk-enlace">{p.enlace}</p>
      <div className="pi-pieza pi-producto">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/landing/hero/blusa.png" alt="" />
        <p>
          <b>{t.nombre}</b>
          <strong>{t.precio}</strong>
          <small>{p.quedan}</small>
        </p>
        {apartada && (
          <span className="pi-sello" aria-hidden="true">
            {t.sello}
          </span>
        )}
      </div>
      <div className="pi-pieza pi-tallas" role="group" aria-label={t.elegir}>
        {t.tallas.map((x) => (
          <button
            key={x}
            type="button"
            aria-pressed={x === talla}
            onClick={() => {
              setTalla(x);
              setApartada(false);
            }}
          >
            {x}
          </button>
        ))}
      </div>
      <div className="pi-pieza pi-acciones">
        <button type="button" onClick={() => setApartada(true)}>
          {t.apartar}
        </button>
        <b>{t.boton}</b>
      </div>
      <p className="sr-only" role="status">
        {apartada ? t.apartada(talla) : ""}
      </p>
    </Pantalla>
    </div>
  );
}
