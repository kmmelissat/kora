import Image from "next/image";
import type { CSSProperties, ReactNode } from "react";
import { BOLSO_EJEMPLO, MES_EJEMPLO, PEDIDO_EJEMPLO, RANKING_EJEMPLO, SEMANAS_EJEMPLO, aDolares, type Centavos } from "@/domain";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { formatearDolares, formatearDolaresSueltos } from "@/lib/formato";
import { textos } from "@/lib/textos";
import "./escenario.css";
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
const MAXIMO_SEMANA = Math.max(...SEMANAS_EJEMPLO);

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

/** Las pestañas del panel (Inicio, Pedidos…), con la activa marcada. */
function Pestanas({ activa }: { activa: number }) {
  return (
    <div className="esc-tabs">
      <Image src="/kora/kori-moneda.svg" alt="" width={22} height={22} className="esc-tabs-kori" />
      {t.panel.tabs.map((tab, i) => (
        <span key={tab} className={i === activa ? "on" : ""}>
          {tab}
        </span>
      ))}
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
        <div className="esc-izq">
          <p data-e="pil" className="esc-pildora">
            <span aria-hidden="true" />
            {t.hero.etiqueta}
          </p>
          <h1 className="esc-cal esc-h1">
            <span data-e="l1" className="esc-ln">
              {t.hero.linea1}
            </span>
            <span data-e="l2" className="esc-ln">
              {t.hero.linea2}
            </span>
            <span data-e="l3" className="esc-ln">
              {t.hero.linea3}
              <mark data-e="marca" className="esc-mark">
                {t.hero.marca}
              </mark>
              {t.hero.cierre}
            </span>
          </h1>
          <p data-e="hs" className="esc-sub">
            {t.hero.apoyo}
          </p>
          <div data-e="hb" className="esc-bs">
            <a href="#lista" data-cta="hero_lista" data-iman className={`${estiloBotonKora("primario")} esc-btn bx bx-p bx-moneda`}>
              <Rodar>{t.hero.boton}</Rodar>
            </a>
            <a href="#preguntas" className={`${estiloBotonKora("secundario")} esc-btn bx bx-s`}>
              <Rodar>{t.hero.secundario}</Rodar>
              <Icon nombre="flecha" className="size-4 bx-flecha" />
            </a>
          </div>
        </div>
        <div data-e="foto" className="esc-der">
          <span aria-hidden="true" className="esc-forma esc-forma-punto" />
          <span aria-hidden="true" className="esc-forma esc-forma-arco" />
          <div className="esc-disco">
            <div className="esc-disco-foto">
              <Image src="/landing/vendedora.webp" alt={t.hero.fotoAlt} fill priority sizes="(min-width: 1024px) 33vw, 380px" className="object-cover" />
            </div>
            <Image src="/kora/kori-moneda.svg" alt="" width={200} height={200} priority className="esc-disco-kori" />
          </div>
          <div className="esc-flw esc-flw-chat">
            <div data-e="flota" className="esc-fl esc-fl-chat">
              <small>{t.hero.chat.quien}</small>
              <p>{t.hero.chat.mensaje}</p>
              <span className="esc-escribe" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
            </div>
          </div>
          <div className="esc-flw esc-flw-pedido">
            <div data-e="flota" className="esc-fl esc-fl-pedido">
              <div className="esc-fl-top">
                <b className="esc-cal">{t.hero.pedido.titulo}</b>
                <span className="esc-tag">{t.hero.pedido.estado}</span>
              </div>
              <div className="esc-track">
                <i style={{ width: pct(ped.abono1, ped.total) }} />
              </div>
              <div className="esc-fl-monto">
                <b className="esc-cal">{d(ped.abono1)}</b>
                <span>
                  {t.hero.pedido.de} {d(ped.total)}
                </span>
              </div>
            </div>
          </div>
          <div className="esc-flw esc-flw-bolso">
            <div data-e="flota" className="esc-fl esc-fl-bolso">
              <span>{t.hero.bolso.titulo}</span>
              <small>{t.hero.bolso.queda}</small>
              <b className="esc-cal">{d(bolso.ganancia)}</b>
            </div>
          </div>
        </div>
      </div>
      <Image data-e="kori" src="/kora/kori-moneda.svg" alt="" width={200} height={200} priority className="esc-kori" />
      <div data-e="lima" className="esc-lima" aria-hidden="true" />
      <div data-e="limawin" className="esc-limawin" aria-hidden="true" />

      <div data-e="prob" id="antes" className="esc-prob">
        <h2 className="esc-cal">{t.problema.titulo}</h2>
        <div className="esc-rows">
          {t.problema.filas.map((f, i) => (
            <div key={f.antes} data-e="fila" className="esc-row">
              <span data-e="antes" className={`esc-old k${i + 1}`}>
                <small>{t.problema.rotulos[i]}</small>
                {f.antes}
              </span>
              <span data-e="despues" className="esc-nw">
                <i aria-hidden="true">
                  <Icon nombre="check" className="size-4" />
                </i>
                {f.despues}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="esc-dark">
        <div data-e="app" className="esc-app">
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
              <div className="esc-aviso">
                <Icon nombre="camion" className="size-3.5" /> {t.tienda.envios}
              </div>
              <div className="esc-banda">
                <span className="esc-logo">{t.tienda.iniciales}</span>
                <div className="esc-banda-txt">
                  <div className="esc-cal esc-banda-nombre">{t.tienda.nombre}</div>
                  <div className="esc-banda-sub">
                    <span className="esc-ok">
                      <Icon nombre="check" className="size-3" /> {t.tienda.verificada}
                    </span>
                    <span>
                      <Icon nombre="estrella" className="size-3" /> {t.tienda.calificacion}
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
                  <div className="esc-card">
                    <h4>{t.pedido.productos}</h4>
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
                    <h4>{t.pedido.cobro}</h4>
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
                  <div className="esc-card esc-envio">
                    <h4>{t.pedido.envioTitulo}</h4>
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
                <div className="esc-card">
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
                    <div data-e="seg" data-w={pct(bolso.envio, bolso.precio)} style={{ ...ancho(pct(bolso.envio, bolso.precio)), background: "var(--color-celeste-11)" }} />
                    <div data-e="seg" data-w={pct(bolso.empaque, bolso.precio)} style={{ ...ancho(pct(bolso.empaque, bolso.precio)), background: "var(--color-violeta-9)" }} />
                  </div>
                  <div className="esc-lg">
                    <span>
                      <i style={{ background: "var(--color-tinta-12)" }} />
                      {t.cuentas.costo} {d(bolso.costo)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-celeste-11)" }} />
                      {t.cuentas.envio} {d(bolso.envio)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-violeta-9)" }} />
                      {t.cuentas.empaque} {d(bolso.empaque)}
                    </span>
                    <span>
                      <i style={{ background: "var(--color-lima-9)", boxShadow: "inset 0 0 0 1px var(--color-lima-10)" }} />
                      {t.cuentas.ganancia} {d(bolso.ganancia)}
                    </span>
                  </div>
                  <h4 className="esc-sem-t">{t.cuentas.semanas}</h4>
                  <div className="esc-sem">
                    {SEMANAS_EJEMPLO.map((v, i) => (
                      <div key={i}>
                        <i data-e="semana" data-h={pct(v, MAXIMO_SEMANA)} style={{ "--h": pct(v, MAXIMO_SEMANA) } as CSSProperties} />
                        <span>
                          {t.cuentas.semana} {i + 1}
                        </span>
                        <b>{d(v)}</b>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="esc-card">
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
