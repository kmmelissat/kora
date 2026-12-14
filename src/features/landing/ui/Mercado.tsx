"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { textos } from "@/lib/textos";
import { Deco } from "./Deco";
import { anton } from "./fuente";

const t = textos.landing.mercado;
// Solo fotos sin logos ni marcas de otros. La blusa, que es "la tuya", va de segunda.
const FOTOS = ["aretes", "blusa", "pijama", "ramo"];

/** El Marketplace en acción: alguien busca y entre lo que aparece está tu producto, y al tocarlo llega el pedido. `Animaciones` lo mueve. */
export function Mercado() {
  const [pedidos, setPedidos] = useState(0);

  return (
    <section id="mercado" className={anton.variable}>
      <Deco tipo="ondas" />
      <div className="me-texto">
        <h2 className="titulo">
          {t.titulo} <em>{t.remate}</em>
        </h2>
        <p>{t.texto}</p>
        <Link href="/marketplace" className="btn iman">
          {t.ver}
        </Link>
        <small>{t.nota}</small>
      </div>

      <div className="me-ventana">
        <div className="me-buscar" aria-hidden="true">
          <span data-texto={t.buscar}>{t.buscar}</span>
          <i>⌕</i>
        </div>
        <ul className="me-categorias" aria-hidden="true">
          {t.categorias.map((categoria) => (
            <li key={categoria}>{categoria}</li>
          ))}
        </ul>
        <div className="me-productos">
          {FOTOS.map((id) => {
            const p = t.productos.find((x) => x.id === id)!;
            const tuyo = id === "blusa";
            return (
              <figure key={id} className={tuyo ? "me-tuyo" : undefined}>
                <Image src={tuyo ? "/landing/hero/blusa.png" : `/landing/mercado/${id}.jpg`} alt="" width={220} height={220} />
                <figcaption>
                  <span>
                    {p.nombre}
                    <small>{tuyo ? t.tuya : p.tienda}</small>
                  </span>
                  <b>{p.precio}</b>
                </figcaption>
                {tuyo && (
                  <button type="button" className="me-tocar" onClick={() => setPedidos((n) => n + 1)}>
                    <span>{t.tocar}</span>
                  </button>
                )}
              </figure>
            );
          })}
        </div>
        {/* La `key` estrena el aviso en cada toque para que vuelva a saltar */}
        <div role="status">
          {pedidos > 0 && (
            <p key={pedidos} className="me-aviso">
              {t.aviso}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
