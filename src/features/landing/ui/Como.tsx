import Image from "next/image";
import { textos } from "@/lib/textos";
import { anton } from "./fuente";

const t = textos.landing.como;
const tel = t.telefono;
// Grosor del teléfono: capas apiladas en el eje Z.
const CAPAS = Array.from({ length: 14 }, (_, i) => i * 2 - 14);
const BARRAS = [30, 46, 38, 62, 52, 76, 100];

function Foto({ className = "" }: { className?: string }) {
  return (
    <div className={`toma ${className}`}>
      <Image src="/landing/hero/blusa.png" alt="" fill sizes="20rem" />
    </div>
  );
}

function Tallas() {
  return (
    <div className="tallas">
      {tel.tallas.map((talla) => (
        <span key={talla}>{talla}</span>
      ))}
    </div>
  );
}

/**
 * Los cuatro pasos alrededor de un teléfono. Al bajar, `Animaciones` pone el paso activo en `data-paso` y el CSS
 * cambia el color, la palabra, el texto y las etiquetas; sin JS o con "menos movimiento" se leen los cuatro pasos.
 */
export function Como() {
  return (
    <section id="como" className={anton.variable}>
      <div className="inunda" aria-hidden="true" />

      <h2>{t.titulo}</h2>

      <div className="palabras" aria-hidden="true">
        {t.pasos.map((p) => (
          <span key={p.palabra}>{p.palabra}</span>
        ))}
      </div>

      <ol className="pasos">
        {t.pasos.map((p, i) => (
          <li key={p.titulo} className="paso">
            <span className="num">{i + 1}</span>
            <h3>{p.titulo}</h3>
            <p>{p.texto}</p>
            <p className="antes">{p.antes}</p>
          </li>
        ))}
      </ol>

      <div className="escenario" aria-hidden="true">
        {t.pasos.map((p) => (
          <div key={p.palabra} className="etiquetas">
            {p.etiquetas.map((e) => (
              <span key={e}>{e}</span>
            ))}
          </div>
        ))}

        <div className="movil">
          {CAPAS.map((z) => (
            <div key={z} className="canto" style={{ transform: `translateZ(${z}px)` }} />
          ))}
          <div className="atras">
            <span className="camaras">
              <i />
              <i />
              <i />
              <b />
              <b />
            </span>
          </div>
          <div className="pant">
            <div className="vista">
              <div className="fila">
                <b className="cal">{tel.nuevo}</b>
                <span className="pill">{tel.armada}</span>
              </div>
              <div className="visor">
                <Foto />
                <div className="escaner" />
              </div>
              <div className="campo">
                <b>{tel.producto}</b>
                <span className="suave">{tel.descripcion}</span>
              </div>
              <div className="fila">
                <Tallas />
                <b className="precio chico">{tel.precio}</b>
              </div>
              <span className="boton">{tel.publicar}</span>
            </div>

            <div className="vista">
              <div className="tienda">
                <i>{tel.tienda[0]}</i>
                <span>
                  <b>{tel.tienda}</b>
                  <small>{tel.enlace}</small>
                </span>
                <span className="pill">{tel.compartir}</span>
              </div>
              <Foto />
              <div className="fila">
                <b className="cal">{tel.producto}</b>
                <b className="precio chico">{tel.precio}</b>
              </div>
              <div className="fila">
                <Tallas />
                <span className="pill alerta">{tel.quedan}</span>
              </div>
              <span className="suave">🛵 {tel.entrega}</span>
              <span className="boton morado">{tel.comprar}</span>
            </div>

            <div className="vista">
              <div className="fila">
                <b className="cal">{tel.pedido}</b>
                <span className="pill">{tel.estado}</span>
              </div>
              <div className="caja">
                <div className="item">
                  <Foto />
                  <span>
                    <b>{tel.producto}</b>
                    <small>{tel.detalle}</small>
                  </span>
                </div>
                <div className="fila total">
                  <span>
                    {tel.total} <span className="pill ok">{tel.pagado}</span>
                  </span>
                  <b>{tel.precio}</b>
                </div>
              </div>
              <ul className="linea">
                {tel.estados.map(([estado, cuando]) => (
                  <li key={estado}>
                    <b>{estado}</b>
                    <small>{cuando}</small>
                  </li>
                ))}
              </ul>
              <span className="boton">{tel.avisar}</span>
            </div>

            <div className="vista oscura">
              <span className="suave">{tel.ganancia}</span>
              <b className="monto">{tel.monto}</b>
              <span className="pill sube">{tel.cambio}</span>
              <div className="barras">
                {BARRAS.map((alto) => (
                  <i key={alto} style={{ height: `${alto}%` }} />
                ))}
              </div>
              <div className="cuenta">
                {tel.cuenta.map(([nombre, monto]) => (
                  <div key={nombre} className="venta">
                    <small>{nombre}</small>
                    <b>{monto}</b>
                  </div>
                ))}
              </div>
              <span className="suave">{tel.recientes}</span>
              {tel.ventas.map(([nombre, monto]) => (
                <div key={nombre} className="fila venta">
                  <span>{nombre}</span>
                  <b>{monto}</b>
                </div>
              ))}
            </div>

            <div className="muesca" />
          </div>
        </div>
      </div>

      {/* Lo que viaja desde el hero: los dedos sobre el teléfono y la blusa que entra a la pantalla. */}
      <div className="dedos" aria-hidden="true">
        <Image src="/landing/hero/vendedora.png" alt="" fill sizes="(min-width: 1024px) 37vw, 100vw" />
      </div>
      <div className="vuela" aria-hidden="true">
        <Image src="/landing/hero/blusa.png" alt="" fill sizes="20rem" />
      </div>

      <div className="avance" aria-hidden="true">
        {t.pasos.map((p) => (
          <i key={p.palabra} />
        ))}
      </div>
    </section>
  );
}
