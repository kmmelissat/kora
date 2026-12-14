/* eslint-disable @next/next/no-img-element */
import type { ReactNode } from "react";
import { landingPantallas as t } from "@/lib/textos/landingPantallas";
import "./pantallas.css";

/** El marco de cada muestra: la barra de arriba de una pantalla de la app. */
export function Pantalla({ titulo, nota = t.ejemplo, children }: { titulo: string; nota?: string; children: ReactNode }) {
  return (
    <div className="pk">
      <p className="pk-barra">
        <b>{titulo}</b>
        <span>{nota}</span>
      </p>
      <div className="pk-cuerpo">{children}</div>
    </div>
  );
}

function Filas({ filas }: { filas: readonly (readonly string[])[] }) {
  return filas.map(([nombre, valor]) => (
    <p key={nombre} className="pi-pieza pk-fila">
      {nombre}
      <b>{valor}</b>
    </p>
  ));
}

export function PantallaProducto() {
  const p = t.productos;
  return (
    <Pantalla titulo={p.titulo}>
      <div className="pi-pieza pk-alta">
        <img src="/landing/hero/blusa.png" alt="" />
        <span className="pk-chip pk-ok">{p.leida}</span>
      </div>
      {p.campos.map(([nombre, valor]) => (
        <p key={nombre} className="pi-pieza pk-campo">
          <small>{nombre}</small>
          {valor}
        </p>
      ))}
      <div className="pk-dos">
        {p.cortos.map(([nombre, valor]) => (
          <p key={nombre} className="pi-pieza pk-campo">
            <small>{nombre}</small>
            {valor}
          </p>
        ))}
      </div>
      <p className="pi-pieza pk-tallas">
        {p.tallas.map((x) => (
          <span key={x} className="pk-chip">{x}</span>
        ))}
        <b className="pk-boton">{p.boton}</b>
      </p>
    </Pantalla>
  );
}

export function PantallaCobros() {
  const c = t.cobros;
  return (
    <Pantalla titulo={c.titulo}>
      <p className="pi-pieza pk-resumen">
        {c.porCobrar[0]}
        <strong>{c.porCobrar[1]}</strong>
      </p>
      {c.filas.map((f) => (
        <div key={f.quien} className="pi-pieza pk-pedido">
          <img src={f.foto} alt="" />
          <p>
            <b>{f.quien}</b>
            <small>{f.que}</small>
            <i style={{ width: `${f.pagado}%` }} />
          </p>
          <p>
            <b>{f.monto}</b>
            <span className={`pk-chip pk-${f.tono}`}>{f.estado}</span>
          </p>
        </div>
      ))}
    </Pantalla>
  );
}

export function PantallaEnvio() {
  const e = t.envios;
  return (
    <Pantalla titulo={e.titulo}>
      <p className="pi-pieza pk-sub">{e.pedido}</p>
      <ol className="pk-linea">
        {e.pasos.map(([paso, cuando], i) => (
          <li key={paso} className="pi-pieza" data-hecho={i < e.hechos || undefined}>
            <b>{paso}</b>
            <small>{cuando}</small>
          </li>
        ))}
      </ol>
      <p className="pi-pieza pk-campo">
        <small>{e.guia[0]}</small>
        {e.guia[1]}
      </p>
    </Pantalla>
  );
}

export function PantallaVender() {
  const v = t.persona;
  return (
    <Pantalla titulo={v.titulo} nota={v.caja}>
      <div className="pk-rejilla">
        {v.productos.map(([foto, nombre, precio]) => (
          <figure key={nombre} className="pi-pieza">
            <img src={foto} alt="" />
            <figcaption>
              {nombre} <b>{precio}</b>
            </figcaption>
          </figure>
        ))}
      </div>
      <Filas filas={v.carrito} />
      <p className="pi-pieza pk-fila pk-suave">
        {v.pago[0]}
        <b>{v.pago[1]}</b>
      </p>
      <b className="pi-pieza pk-boton pk-ancho">{v.boton}</b>
    </Pantalla>
  );
}

export function PantallaGanancia() {
  const g = t.cuentas;
  return (
    <Pantalla titulo={g.titulo} nota={g.mes}>
      <p className="pi-pieza pk-grande">
        <small>{g.total[0]}</small>
        {g.total[1]}
      </p>
      <div className="pi-pieza pk-barras">
        {g.semanas.map(([semana, alto]) => (
          <span key={semana}>
            <i style={{ height: `${alto}%` }} />
            <small>{semana}</small>
          </span>
        ))}
      </div>
      <Filas filas={g.filas} />
    </Pantalla>
  );
}

export function PantallaKori() {
  const k = t.kori;
  return (
    <Pantalla titulo={k.titulo} nota={k.estado}>
      <p className="pi-pieza pk-globo pk-tu">{k.tu}</p>
      <div className="pi-pieza pk-hecho">
        <p className="pk-fila">
          <b>✓ {k.hecho}</b>
          <u>{k.deshacer}</u>
        </p>
        {k.filas.map(([nombre, valor]) => (
          <p key={nombre} className="pk-fila">
            {nombre}
            <b>{valor}</b>
          </p>
        ))}
      </div>
      <p className="pi-pieza pk-escribir">
        {k.escribir}
        <span>↑</span>
      </p>
    </Pantalla>
  );
}
