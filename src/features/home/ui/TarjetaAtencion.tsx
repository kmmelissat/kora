import type { Route } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { accionesDe } from "@/components/nav/acciones";
import { formatearDolares, tiempoRestante } from "@/lib/formato";
import { ruta } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { Panel } from "./Panel";
import type { ResumenInicio } from "../resumen";

const t = textos.inicio;

/** Estrellita de cuatro puntas que titila (la animación `.estrella` de globals.css). */
function Destello({ className, retraso }: { className: string; retraso: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" style={{ "--retraso": retraso } as React.CSSProperties} className={`estrella pointer-events-none absolute fill-violeta-9 motion-reduce:animate-none ${className}`}>
      <path d="M12 0c.8 6.4 5.6 11.2 12 12-6.4.8-11.2 5.6-12 12-.8-6.4-5.6-11.2-12-12C6.4 11.2 11.2 6.4 12 0z" />
    </svg>
  );
}

type Pendiente = { clave: string; punto: string; cifra: string; titulo: string; detalle: string; href: Route; accion: string };

/** Lo que hay que hacer hoy, de más a menos urgente: primero los apartados que vencen, luego cobrar y enviar. */
function pendientes(r: ResumenInicio, ahora: Date): Pendiente[] {
  const lista: Pendiente[] = r.seEnfrian.slice(0, 3).map((p) => ({
    clave: `apartado-${p.id}`,
    punto: "bg-violeta-9",
    cifra: formatearDolares(p.total),
    titulo: p.cliente ?? textos.pedidos.sinCliente,
    detalle: `Apartado · ${t.venceEn(tiempoRestante(p.venceEn!, ahora))}`,
    href: ruta(`/pedidos/${p.codigo}`),
    accion: t.cobrarAccion,
  }));
  if (r.porPagar > 0)
    lista.push({ clave: "por-pagar", punto: "bg-foreground", cifra: String(r.porPagar), titulo: t.porPagarEtiqueta(r.porPagar), detalle: t.porPagarAyuda, href: "/pedidos?estado=pendiente", accion: t.verAccion });
  if (r.porEnviar > 0)
    lista.push({ clave: "por-enviar", punto: "bg-turquesa-9", cifra: String(r.porEnviar), titulo: t.porEnviarTitulo(r.porEnviar), detalle: t.porEnviarAyuda, href: "/pedidos?estado=pagado", accion: t.enviarAccion });
  return lista;
}

/** Lo que hay que hacer hoy: un número grande, una sola acción y el resto como pendientes chicos. El color cambia con lo urgente. */
export function TarjetaAtencion({ r, ahora }: { r: ResumenInicio; ahora: Date }) {
  const [principal, ...resto] = pendientes(r, ahora);
  if (!principal) {
    return (
      <Panel role="region" aria-labelledby="atencion" className="flex h-full flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="atencion" className="text-lg font-semibold">
              {t.accionesTitulo}
            </h2>
            <p className="text-sm text-texto-2">{t.alDiaTexto}</p>
          </div>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <Icon nombre="check" className="size-4" />
            {t.alDiaTitulo}
          </span>
        </div>
        <ul className="grid flex-1 auto-rows-fr grid-cols-2 gap-3">
          {accionesDe().map((a) => (
            <li key={a.href} className="flex">
              <Link
                href={a.href}
                className="group relative flex min-h-24 w-full flex-col justify-between overflow-hidden rounded-[20px] border border-linea bg-gris-50 p-4 text-foreground transition-colors hover:bg-gris-100 focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                {a.href === "/asistente" && (
                  <>
                    <Destello className="right-4 top-3 size-4" retraso="0s" />
                    <Destello className="right-10 top-8 size-2.5" retraso="0.9s" />
                    <Destello className="right-3 top-12 size-3" retraso="1.7s" />
                  </>
                )}
                <span className={`flex size-9 items-center justify-center rounded-full ${a.href === "/productos/nuevo" ? "bg-primary text-primary-foreground" : "bg-ficha-verde text-chip-texto-verde"}`}>
                  <Icon nombre={a.icono} className="size-5" />
                </span>
                <span className="flex items-end justify-between gap-2 text-sm font-semibold leading-tight">
                  {a.etiqueta}
                  <Icon nombre="adelante" className="size-4 shrink-0 opacity-60 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    );
  }

  return (
    <section aria-labelledby="atencion" className="relative flex h-full flex-col gap-5 rounded-[24px] bg-accent p-6 text-accent-foreground dark:border dark:border-border dark:bg-card dark:text-foreground">
      <h2 id="atencion" className="text-lg">
        {t.accionTitulo}
      </h2>

      <div className="flex flex-1 flex-col justify-center">
        <p className="font-heading text-[56px] leading-none tracking-normal">{principal.cifra}</p>
        <p className="mt-2 text-lg font-semibold">{principal.titulo}</p>
        <p className="text-sm">{principal.detalle}</p>
      </div>

      <div className="flex items-end justify-between gap-3">
        <Link
          href={principal.href}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 max-sm:flex-1 max-sm:justify-center"
        >
          {principal.accion}
          <Icon nombre="adelante" className="size-4" />
        </Link>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kora/kori-senala.svg" alt="" className="size-[96px] shrink-0" />
      </div>

      {resto.length > 0 && (
        <ul className="flex flex-col gap-1 border-t border-accent-foreground/20 pt-3 dark:border-border">
          {resto.map((p) => (
            <li key={p.clave}>
              <Link href={p.href} className="flex min-h-10 items-center gap-2.5 rounded-full px-3 text-sm font-medium hover:bg-card/50 dark:hover:bg-secondary">
                <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${p.punto}`} />
                <span className="min-w-0 flex-1 truncate">
                  <b className="font-semibold">{p.cifra}</b> {p.titulo}
                </span>
                <Icon nombre="adelante" className="size-4 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
