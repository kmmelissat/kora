import { StarBorder } from "./StarBorder";
import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { BOLSO_EJEMPLO, MARGEN_BOLSO_EJEMPLO, MES_EJEMPLO, PEDIDO_EJEMPLO, RANKING_EJEMPLO, aDolares, type Centavos } from "@/domain";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { textos } from "@/lib/textos";
import "./escenario.css";
import GhostFibers from "./GhostFibers";
import { Rodar } from "./Rodar";
import { Foto, fotoDe } from "./Telefono";

const t = textos.landing.escenario;
const ej = textos.landing.ejemplos;

const d = (c: Centavos) => formatearDolaresSueltos(aDolares(c));
const pct = (parte: number, total: number) => `${(parte / total) * 100}%`;
const ancho = (valor: string) => ({ "--w": valor }) as CSSProperties;

const PRODUCTOS_TIENDA = ["Bolso de cuero", "Taza floral", "Zapatillas blancas 38", "Gorra beige", "Vela de soya", "Lip gloss"] as const;
type Tarjeta = { etiqueta?: string; antes?: string; estrellas: string };
const tarjetaDe = (nombre: string) => (t.tienda.tarjetas as Record<string, Tarjeta>)[nombre];
const MAXIMO = Math.max(...RANKING_EJEMPLO.map((p) => p.ganancia));

/** Cada palabra del titular en su propio tramo: sobre ellas caen las monedas del hero (ContadorHero.tsx). */
const palabras = (texto: string) =>
  texto
    .split(" ")
    .filter(Boolean)
    .map((w, i, todas) => (
      <span key={`${w}-${i}`} className="esc-pal">
        {w}
        {i < todas.length - 1 ? " " : ""}
      </span>
    ));

/** Alto de cada barra de la gráfica de la tarjeta (de lunes a domingo; el último es hoy). */

const NOTA = (nombre: string, clases: string, arriba: number, extra?: ReactNode) => {
  const n = t.notas[nombre as keyof typeof t.notas];
  return (
    <div data-e={`co-${nombre}`} className={`esc-co ${clases}`} style={{ "--arriba": `${arriba}px` } as CSSProperties}>
      <b>{n.titulo}</b>
      {n.texto}
      {extra}
    </div>
  );
};

/** Una fila del problema: el objeto de antes de un lado y, del otro, lo que hace Kora. Escritorio la gira; celular la gira con el scroll. */
function Giro({ f, i }: { f: (typeof t.problema.filas)[number]; i: number }) {
  return (
    <div data-e="giro" className="esc-giro">
      <div className="esc-fa">
        <span className="esc-rot">{t.problema.rotulos[i]}</span>
        <div className="esc-obj">
          {f.objeto.map((l, j) => (
            <p key={l} className={j % 2 ? "y" : "m"}>
              {l}
            </p>
          ))}
        </div>
        <small>{f.antes}</small>
      </div>
      <div className="esc-re">
        <span className="esc-rot">{t.problema.conKora}</span>
        <b>{f.despues}</b>
        {f.kora.map((u) => (
          <div key={u.rotulo} className="esc-ui">
            <span>
              <small>{u.rotulo}</small>
              {u.valor}
            </span>
            <i aria-hidden="true">
              <Icon nombre="check" className="size-3.5" />
            </i>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Las pestañas del panel (Inicio, Pedidos…), con la activa marcada, y a la derecha la tienda de quien entró. */
function Pestanas({ activa }: { activa: number }) {
  return (
    <div className="esc-cab">
      <div className="esc-tabs">
        <Image src="/kora/kori-moneda.svg" alt="" width={22} height={22} className="esc-tabs-kori" />
        {t.panel.tabs.map((tab, i) => (
          <span key={tab} className={i === activa ? "on" : ""}>
            {tab}
          </span>
        ))}
      </div>
      <div className="esc-tabs-yo" aria-hidden="true">
        <b>{t.tienda.iniciales}</b>
        {t.tienda.nombre}
      </div>
    </div>
  );
}

/**
 * La portada, en un solo escenario. En escritorio con movimiento queda fijo y se transforma al bajar (movimientoEscenario.ts): el titular se
 * abre, Kori se vuelve un círculo lima que abre el problema, el círculo se encoge hasta ser la ventana de tu tienda, la ventana se vuelve el
 * celular de tu cliente y después el panel con el pedido y tus cuentas. En celular o con "menos movimiento" todo fluye una pieza debajo de otra
 * (ver escenario.css). Es HTML del servidor: lo que se anima se encuentra por `data-e`.
 */
export function Escenario() {
  const ped = PEDIDO_EJEMPLO;
  const bolso = BOLSO_EJEMPLO;
  const mes = MES_EJEMPLO;
  const productos = PRODUCTOS_TIENDA.map((nombre) => ej.productos.find((p) => p.nombre === nombre)).filter((p) => p !== undefined);
  return (
    <section data-e="escenario" className="esc" aria-label={textos.nombre}>
      <div data-e="hero" className="esc-hero">
        <div className="aur-rayos" aria-hidden="true">
          <GhostFibers glowColor="#19b5a5" secondaryColor="#6f55f1" lineColor="#c8f169" layers={3} twist={1.2} threads={72} fiberStyle="dots" depthOfField={0.85} hoverEffect="focus" intro />
        </div>
        <div className="esc-izq">
          <h1 className="esc-cal esc-h1">
            <span data-e="l1" className="esc-ln">
              {palabras(t.hero.linea1)}
            </span>
            <span data-e="l2" className="esc-ln">
              {palabras(t.hero.linea2)}
            </span>
            <span data-e="l3" className="esc-ln">
              {t.hero.linea3}
              <mark data-e="marca" className="esc-mark">
                {palabras(t.hero.marca)}
              </mark>
              {t.hero.cierre}
            </span>
          </h1>
          <div className="esc-pie">
            <p data-e="hs" className="esc-sub">
              {t.hero.apoyo}
            </p>
            <div data-e="hb" className="esc-bs">
              <StarBorder
                as="a"
                href="#lista"
                data-cta="hero_lista"
                data-iman
                color="#ffffff"
                trailColor="#6f55f1"
                backgroundColor="#c8f169"
                borderColor="rgba(14, 31, 43, 0.12)"
                radius={999}
                thickness={2}
                duration={3.6}
                trailLength={0.35}
                glow={0.5}
                className={`${estiloBotonKora("primario")} bx esc-btn esc-cta`}
              >
                <Rodar>{t.hero.boton}</Rodar>
                <span aria-hidden="true" className="bx-fl">
                  <span>↗</span>
                </span>
              </StarBorder>
            </div>
          </div>
        </div>
      </div>
      <div data-e="lima" className="esc-lima" aria-hidden="true" />
      <div data-e="limawin" className="esc-limawin" aria-hidden="true" />

      <div className="mv-prob" aria-hidden="true">
        <p className="esc-cal">{t.problema.titulo}</p>
        <div className="mv-stage">
          {t.problema.filas.map((f, i) => (
            <div key={f.antes} data-mv="c" className={`mv-c esc-o${i + 1}`}>
              <Giro f={f} i={i} />
            </div>
          ))}
        </div>
      </div>

      <div data-e="prob" id="antes" className="esc-prob">
        <h2 className="esc-cal">{t.problema.titulo}</h2>
        <div className="esc-rows">
          {t.problema.filas.map((f, i) => (
            <div key={f.antes} data-e="fila" className={`esc-row esc-o${i + 1}`}>
              <Giro f={f} i={i} />
            </div>
          ))}
        </div>
      </div>

      <div className="esc-dark">
        <div data-e="fondo" className="esc-fondo" aria-hidden="true">
        </div>
        <div className="mv-cap">
          {textos.landing.escenario.movil.pasos.map((p) => (
            <div key={p.titulo} data-mv="cap">
              <b className="esc-cal">{p.titulo}</b>
              <p>{p.texto}</p>
            </div>
          ))}
        </div>
        <div data-e="app" className="esc-app">
          <div className="esc-estado" aria-hidden="true">
            <b>9:41</b>
            <span className="esc-estado-ic">
              <svg viewBox="0 0 18 12" width="18" height="12" fill="currentColor"><rect x="0" y="8" width="3" height="4" rx="1" /><rect x="5" y="5" width="3" height="7" rx="1" /><rect x="10" y="2.5" width="3" height="9.5" rx="1" /><rect x="15" y="0" width="3" height="12" rx="1" /></svg>
              <svg viewBox="0 0 16 12" width="16" height="12" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M1.5 4.2a9.5 9.5 0 0 1 13 0M3.7 6.9a6.3 6.3 0 0 1 8.6 0M6 9.4a3 3 0 0 1 4 0" /></svg>
              <svg viewBox="0 0 27 13" width="27" height="13" fill="none"><rect x="0.5" y="0.5" width="23" height="12" rx="3.8" stroke="currentColor" opacity="0.4" /><rect x="2" y="2" width="20" height="9" rx="2.6" fill="currentColor" /><path d="M25 4.5v4c.8-.3 1.5-1.1 1.5-2s-.7-1.7-1.5-2Z" fill="currentColor" opacity="0.45" /></svg>
            </span>
          </div>
          <div data-e="bar" className="esc-bar" aria-hidden="true">
            <span className="esc-luces">
              <b />
              <b />
              <b />
            </span>
            <span className="esc-flechas">
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="M10 3 5 8l5 5" />
              </svg>
              <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                <path d="m6 3 5 5-5 5" />
              </svg>
            </span>
            <span className="esc-url">
              <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor">
                <path d="M8 1.5a3.5 3.5 0 0 0-3.5 3.5v1.5H4a1 1 0 0 0-1 1V13a1.5 1.5 0 0 0 1.5 1.5h7A1.5 1.5 0 0 0 13 13V7.5a1 1 0 0 0-1-1h-.5V5A3.5 3.5 0 0 0 8 1.5Zm2 5H6V5a2 2 0 1 1 4 0v1.5Z" />
              </svg>
              <span data-e="url">{t.tienda.url}</span>
            </span>
            <svg className="esc-recarga" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M13 8a5 5 0 1 1-1.6-3.7M13 2.5v3h-3" />
            </svg>
          </div>
          <div className="esc-body">
            {/* La tienda: como se ve la vitrina de una vendedora */}
            <div data-e="s1" id="tienda" className="esc-scr esc-store">
              <div className="esc-tin">
                <div className="esc-portada" aria-hidden="true" />
                <div className="esc-perfil">
                  <span className="esc-logo">{t.tienda.iniciales}</span>
                  <div className="esc-banda-txt">
                    <div className="esc-cal esc-banda-nombre">
                      {t.tienda.nombre}
                      <span className="esc-sello">
                        <Icon nombre="check" className="size-3" />
                      </span>
                    </div>
                    <div className="esc-banda-det">{t.tienda.detalle}</div>
                  </div>
                  <div className="esc-banda-acc">
                    <span className={`${estiloBotonKora("secundario")} esc-btn-sm`}>{t.tienda.escribir}</span>
                    <span className={`${estiloBotonKora("primario")} esc-btn-sm`}>
                      <Icon nombre="carrito" className="size-4" /> {t.tienda.carrito}
                    </span>
                  </div>
                </div>
                <div className="esc-meta">
                  <span className="esc-envios">
                    <Icon nombre="camion" className="size-3.5" /> {t.tienda.envios}
                  </span>
                  <span className="esc-ok">
                    <Icon nombre="check" className="size-3" /> {t.tienda.verificada}
                  </span>
                  <span>
                    <Icon nombre="estrella" className="size-3" /> {t.tienda.calificacion}
                  </span>
                </div>
                <div className="esc-filtros">
                  <span className="esc-busca">
                    <Icon nombre="buscar" className="size-4" /> {t.tienda.buscar}
                  </span>
                  {t.tienda.categorias.map((c, i) => (
                    <span key={c} className={`esc-chip${i === 0 ? " on" : ""}`}>
                      {c}
                    </span>
                  ))}
                </div>
                <div className="esc-promo">
                  <div>
                    <small>{t.tienda.promo.etiqueta}</small>
                    <b className="esc-cal">{t.tienda.promo.titulo}</b>
                    <span className="esc-promo-btn">{t.tienda.promo.ver}</span>
                  </div>
                  <span className="esc-promo-foto">
                    <Foto slug={fotoDe("Taza floral")} tamanos="120px" />
                  </span>
                </div>
                <div className="esc-pgw">
                  {productos.map((p) => {
                    const tj = tarjetaDe(p.nombre);
                    return (
                      <div key={p.nombre} data-e="producto" className={`esc-pc${p.nombre === t.ficha.producto ? " esc-pc-1" : ""}`}>
                        <div className="esc-im">
                          <Foto slug={p.foto} tamanos="(min-width: 1024px) 280px, 45vw" />
                          {tj.etiqueta && <span className={`esc-eti${tj.etiqueta === "Oferta" ? " of" : ""}`}>{tj.etiqueta}</span>}
                          <span className="esc-fav" aria-hidden="true">
                            <Icon nombre="corazon" className="size-3.5" />
                          </span>
                          <span className="esc-mas-btn" aria-hidden="true">
                            <Icon nombre="mas" className="size-4" />
                          </span>
                        </div>
                        <b>{p.nombre}</b>
                        <div className="esc-pr">
                          <span>{d(p.precio as Centavos)}</span>
                          {tj.antes && <s>{tj.antes}</s>}
                          <em>
                            <Icon nombre="estrella" className="size-3" /> {tj.estrellas}
                          </em>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className="esc-flota" aria-hidden="true">
                  <span className="esc-flota-n">2</span>
                  <span className="esc-flota-t">{t.tienda.carrito}</span>
                  <b>{d((productos[0].precio + productos[1].precio) as Centavos)}</b>
                </div>
                <div data-e="ficha" className="esc-sheet">
                  <div className="r1">
                    <span className="th">
                      <Foto slug={fotoDe(t.ficha.producto)} tamanos="62px" />
                    </span>
                    <div>
                      <div className="esc-cal" style={{ fontSize: 20 }}>
                        {t.ficha.producto}
                      </div>
                      <div style={{ color: "var(--color-turquesa-11)", fontWeight: 500 }}>
                        {d(PEDIDO_EJEMPLO.producto)} · {t.ficha.disponible}
                      </div>
                    </div>
                  </div>
                  <div className="bt">
                    <span className={`${estiloBotonKora("secundario")} pointer-events-none`}>{t.ficha.apartar}</span>
                    <span className={`${estiloBotonKora("primario")} pointer-events-none`}>{t.ficha.comprar}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* El pedido: como se ve en el panel */}
            <div data-e="s2" id="pedido" className="esc-scr">
              <Pestanas activa={1} />
              <div className="esc-pedido">
                <div className="esc-cli">
                  <span className="esc-av esc-av-g">{t.pedido.iniciales}</span>
                  <div className="esc-cli-txt">
                    <div className="esc-cal" style={{ fontSize: 20 }}>
                      {t.pedido.titulo} · {t.pedido.cliente}
                    </div>
                    <div className="esc-sm">{t.pedido.contacto}</div>
                  </div>
                  <span className="esc-tag">{t.pedido.canal}</span>
                  <span className={`${estiloBotonKora("secundario")} esc-btn-sm`}>
                    <Icon nombre="chat" className="size-4" /> {t.pedido.whatsapp}
                  </span>
                </div>
                <div className="esc-toca">
                  <div className="esc-pasos">
                    {t.pedido.pasos.map((paso) => (
                      <span key={paso} data-e="paso-panel" className="on">
                        {paso}
                      </span>
                    ))}
                  </div>
                  <span className={`${estiloBotonKora("primario")} esc-btn-sm`}>{t.pedido.accion}</span>
                </div>
                <div className="esc-dos">
                  <div data-e="c-productos" className="esc-card">
                    <p className="esc-ct">{t.pedido.productos}</p>
                    <div className="esc-rw">
                      <span className="t">
                        <span className="esc-th">
                          <Foto slug={fotoDe(t.ficha.producto)} tamanos="40px" />
                        </span>
                        <span>
                          {t.ficha.producto}
                          <small>{t.pedido.cantidad}</small>
                        </span>
                      </span>
                      <span>{d(ped.producto)}</span>
                    </div>
                    <div className="esc-rw">
                      <span>
                        {t.pedido.envio}
                        <small>{t.pedido.pagaEnvio}</small>
                      </span>
                      <span>{d(ped.envio)}</span>
                    </div>
                    <div className="esc-rw tot">
                      <b>{t.pedido.total}</b>
                      <b>{d(ped.total)}</b>
                    </div>
                    <div className="esc-gp">
                      <span>{t.pedido.gananciaPedido}</span>
                      <b>{d(bolso.ganancia)}</b>
                    </div>
                  </div>
                  <div className="esc-col">
                  <div className="esc-card">
                    <p className="esc-ct">{t.pedido.cobro}</p>
                    <div className="esc-saldo">
                      <span>{t.pedido.saldo}</span>
                      <b data-e="saldo" className="esc-cal">
                        {d(0 as Centavos)}
                      </b>
                    </div>
                    <div className="esc-track">
                      <i data-e="barra" />
                    </div>
                    <div className="esc-pagos">
                      <div data-e="abono1">
                        <span>
                          <Icon nombre="banco" className="size-4" /> {t.pedido.abono} · {t.pedido.metodo1}
                          <small>{t.pedido.fecha1}</small>
                        </span>
                        <b>{d(ped.abono1)}</b>
                      </div>
                      <div data-e="abono2">
                        <span>
                          <Icon nombre="efectivo" className="size-4" /> {t.pedido.abono} · {t.pedido.metodo2}
                          <small>{t.pedido.fecha2}</small>
                        </span>
                        <b>{d(ped.abono2)}</b>
                      </div>
                    </div>
                  </div>
                  <div data-e="c-envio" className="esc-card esc-envio">
                    <p className="esc-ct">{t.pedido.envioTitulo}</p>
                    <div>
                      <Icon nombre="camion" className="size-5" />
                      <span>
                        {t.pedido.envioDireccion}
                        <small>{t.pedido.envioDetalle}</small>
                      </span>
                    </div>
                  </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Las cuentas */}
            <div data-e="s3" id="cuentas" className="esc-scr">
              <Pestanas activa={t.cuentas.tabsActivo} />
              <div className="esc-3 esc-two">
                <div data-e="c-bolso" className="esc-card">
                  <h3 className="esc-cal">{t.cuentas.producto}</h3>
                  <div className="esc-sm">{t.cuentas.subtitulo}</div>
                  <div data-e="ganancia" className="esc-big" style={{ marginTop: 10, color: "var(--color-turquesa-11)" }}>
                    {d(bolso.ganancia)}
                  </div>
                  <div data-e="ganancia-texto" className="esc-sm">
                    {t.cuentas.teQueda}
                  </div>
                  <div className="esc-wf">
                    <div data-e="seg" data-w={pct(bolso.costo, bolso.precio)} style={{ ...ancho(pct(bolso.costo, bolso.precio)), background: "var(--color-tinta-12)" }}>
                      {t.cuentas.costo} {d(bolso.costo)}
                    </div>
                    <div data-e="seg" data-w={pct(bolso.envio, bolso.precio)} style={{ ...ancho(pct(bolso.envio, bolso.precio)), background: "var(--color-tinta-9)" }} />
                    <div data-e="seg" data-w={pct(bolso.empaque, bolso.precio)} style={{ ...ancho(pct(bolso.empaque, bolso.precio)), background: "var(--color-tinta-7)" }} />
                  </div>
                  <div className="esc-precio">
                    <span>{t.cuentas.precioVentaRotulo}</span>
                    <b>{d(bolso.precio)}</b>
                    <em>
                      {t.cuentas.margen} {MARGEN_BOLSO_EJEMPLO}%
                    </em>
                  </div>
                  <div className="esc-lg">
                    <span>
                      <i style={{ background: "var(--color-tinta-12)" }} />
                      {t.cuentas.costo} {d(bolso.costo)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-tinta-9)" }} />
                      {t.cuentas.envio} {d(bolso.envio)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-tinta-7)" }} />
                      {t.cuentas.empaque} {d(bolso.empaque)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-lima-9)", boxShadow: "inset 0 0 0 1px var(--color-lima-10)" }} />
                      {t.cuentas.ganancia} {d(bolso.ganancia)}
                    </span>
                  </div>
                </div>
                <div data-e="c-mes" className="esc-card">
                  <div className="esc-mesh">
                    <h3 className="esc-cal">{t.cuentas.mes}</h3>
                    <span className="esc-tag">{t.cuentas.periodo}</span>
                  </div>
                  <div className="esc-sm">
                    {t.cuentas.mesSub} · <b style={{ color: "var(--color-turquesa-11)" }}>{d(mes.ganancia)}</b>
                  </div>
                  <div className="esc-rk" style={{ marginTop: 6 }}>
                    {RANKING_EJEMPLO.map((p, i) => (
                      <div key={p.producto} className={`r${i === RANKING_EJEMPLO.length - 1 ? " lo" : ""}`}>
                        <span>{p.producto}</span>
                        <em data-e="barra-producto" data-w={pct(p.ganancia, MAXIMO)} style={ancho(pct(p.ganancia, MAXIMO))} />
                        <b>{d(p.ganancia)}</b>
                      </div>
                    ))}
                  </div>
                  <div className="esc-chips">
                    {t.cuentas.balance.map((rotulo, i) => (
                      <div key={rotulo} data-e="chip">
                        <span>{rotulo}</span>
                        <b>{d([mes.dinero, mes.porCobrar, mes.inventario][i])}</b>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <p className="esc-nota">{t.cuentas.ejemplo}</p>
            </div>
            <svg data-e="cursor" className="esc-cursor" viewBox="0 0 20 24" width="20" height="24" aria-hidden="true">
              <path d="M2 1.5v17l4.6-4.1 3 6.8 3-1.3-3-6.6H17L2 1.5Z" fill="#14202b" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="esc-ios" aria-hidden="true">
            <div className="esc-ios-pts"><i /><i /><i /></div>
            <div className="esc-ios-bar">
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 5-7 7 7 7" /></svg>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity="0.35"><path d="m9 5 7 7-7 7" /></svg>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" /></svg>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 5.5C9.5 3.5 6 3.5 3 5v14c3-1.5 6.500-1.500 9 .5 2.500-2 6-2 9-.5V5c-3-1.500-6.500-1.500-9 .5ZM12 5.500v14" /></svg>
              <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"><rect x="8" y="3" width="12" height="12" rx="2.500" /><path d="M16 19v0a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2" strokeLinecap="round" /></svg>
            </div>
            <span className="esc-ios-home" />
          </div>
        </div>

        {/* Lo que ve tu cliente: la pantalla de seguimiento, al lado del panel */}
        <div data-e="seguimiento" className="esc-ph">
          <div className="esc-bn">
            <Image src="/kora/kori-corriendo.svg" alt="" width={54} height={54} style={{ width: 54, height: "auto" }} />
            {t.pedido.seguimiento.titulo}
          </div>
          <div className="esc-tl">
            {t.pedido.seguimiento.pasos.map((paso) => (
              <div key={paso} data-e="paso" className="on">
                {paso}
              </div>
            ))}
          </div>
        </div>

        <div className="esc-cos">
          {NOTA("foto", "l", -200)}
          {NOTA("doble", "r", -70)}
          {NOTA("variantes", "l", 100)}
          {NOTA("compran", "r pr", -130)}
          {NOTA("cobro", "l pl", 70)}
          {NOTA(
            "comprobante",
            "l v",
            -110,
            <div className="esc-rc">
              {t.notas.comprobante.ejemplo} · {formatearDolares(ped.abono1)}
            </div>,
          )}
          {NOTA("seguimiento", "r ps", -260)}
          {NOTA("costo", "l", -190)}
          {NOTA("balance", "r", 150)}
        </div>
      </div>
    </section>
  );
}
