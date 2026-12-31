import type { Route } from "next";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { estiloBoton } from "@/components/ui/Button";
import { formatearDolares, tiempoRestante } from "@/lib/formato";
import { ruta } from "@/lib/ruta";
import { textos } from "@/lib/textos";
import { Panel } from "./Panel";
import type { ResumenInicio } from "../resumen";

const t = textos.inicio;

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

/** Lo que hay que hacer hoy: un número, una sola acción y el resto como pendientes chicos. Sin bloques de color: la tarjeta es de superficie y manda el contenido. */
export function TarjetaAtencion({ r, ahora }: { r: ResumenInicio; ahora: Date }) {
  const [principal, ...resto] = pendientes(r, ahora);
  if (!principal) {
    return (
      <Panel role="region" aria-labelledby="atencion" className="flex h-full flex-col justify-center gap-3">
        <div className="flex items-start justify-between gap-3">
          <h2 id="atencion" className="text-base font-semibold">
            {t.accionTitulo}
          </h2>
          <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-chip-verde px-3 py-1 text-xs font-medium text-chip-texto-verde">
            <Icon nombre="check" className="size-4" />
            {t.alDiaTitulo}
          </span>
        </div>
        <p className="text-sm text-texto-2">{t.alDiaTexto}</p>
      </Panel>
    );
  }

  return (
    <Panel role="region" aria-labelledby="atencion" className="flex h-full flex-col gap-4">
      <h2 id="atencion" className="text-base font-semibold">
        {t.accionTitulo}
      </h2>

      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="text-4xl leading-none font-semibold tracking-tight">{principal.cifra}</p>
          <p className="mt-2 truncate font-semibold">{principal.titulo}</p>
          <p className="text-sm text-texto-2">{principal.detalle}</p>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/kora/kori-senala.svg" alt="" className="kori-contorno size-20 shrink-0" />
      </div>

      <Link href={principal.href} className={`${estiloBoton("primario", "chico")} w-full sm:w-fit`}>
        {principal.accion}
        <Icon nombre="adelante" className="size-4" />
      </Link>

      {resto.length > 0 && (
        <ul className="flex flex-col border-t border-linea pt-2">
          {resto.map((p) => (
            <li key={p.clave}>
              <Link href={p.href} className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 text-sm font-medium hover:bg-superficie-2">
                <span aria-hidden="true" className={`size-2 shrink-0 rounded-full ${p.punto}`} />
                <span className="min-w-0 flex-1 truncate">
                  <b className="font-semibold">{p.cifra}</b> {p.titulo}
                </span>
                <Icon nombre="adelante" className="size-4 shrink-0 text-texto-2" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
