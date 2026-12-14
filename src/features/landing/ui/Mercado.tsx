import Image from "next/image";
import Link from "next/link";
import { textos } from "@/lib/textos";
import { anton } from "./fuente";

const t = textos.landing.mercado;
const COLUMNAS = [0, 1, 2].map((c) => t.productos.filter((_, i) => i % 3 === c));

/** El Marketplace: un muro inclinado de productos de ejemplo, con las columnas subiendo y bajando (solo CSS). */
export function Mercado() {
  return (
    <section id="mercado" className={anton.variable}>
      <div className="mercado-texto">
        <h2>{t.titulo}</h2>
        <p>{t.texto}</p>
        <Link href="/marketplace" className="btn">{t.ver}</Link>
        <small>{t.nota}</small>
      </div>
      <div className="muro" aria-hidden="true">
        {COLUMNAS.map((productos, c) => (
          <div key={c} className="muro-col">
            {/* Repetidos para que la vuelta no muestre huecos: se corre la mitad y vuelve a empezar */}
            {[0, 1, 2, 3].flatMap((vuelta) =>
              productos.map((p) => {
                // La blusa es la del hero: representa la tienda de quien está leyendo.
                const tuyo = p.id === "blusa";
                return (
                  <div key={`${vuelta}-${p.id}`} className={tuyo ? "muro-foto tuyo" : "muro-foto"}>
                    <Image src={tuyo ? "/landing/hero/blusa.png" : `/landing/mercado/${p.id}.jpg`} alt="" fill sizes="(min-width: 861px) 240px, 33vw" />
                    {tuyo && <span>{p.tienda}</span>}
                    <b>{p.precio}</b>
                  </div>
                );
              }),
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
