import { estiloBoton } from "@/components/ui/Button";
import { formatearFecha } from "@/lib/formato";
import { sitioUrl } from "./enlace";
import { textos } from "@/lib/textos";
import { invitarAction, quitarAction } from "../actions/invitar";
import { descuentoEnTexto } from "../descuentoTexto";
import type { PersonaJoinlist } from "../repositorio";

const t = textos.joinlist;
const campo = "h-10 rounded-xl border border-linea bg-white px-3 text-sm";

/** La joinlist en el panel de la admin: quién se apuntó, su enlace de invitación y su descuento. */
export function JoinlistAdmin({ lista }: { lista: PersonaJoinlist[] | null }) {
  return (
    <section aria-labelledby="joinlist" className="flex flex-col gap-3">
      <div>
        <h2 id="joinlist" className="text-lg font-bold">
          {t.adminTitulo}
        </h2>
        <p className="text-sm text-texto-2">{t.adminDescripcion}</p>
      </div>
      {lista === null ? (
        <p className="rounded-2xl border border-dashed border-linea bg-white p-5 font-bold">{t.adminSinSql}</p>
      ) : lista.length === 0 ? (
        <p className="text-texto-2">{t.adminVacio}</p>
      ) : (
        <>
          <p className="text-sm font-bold">{t.adminConteo(lista.length, lista.filter((p) => p.conCuenta).length)}</p>
          <ul className="flex flex-col gap-2">
            {lista.map((p) => (
              <li key={p.id} className={`flex flex-col gap-3 rounded-2xl border border-linea p-3 ${p.conCuenta ? "bg-chip-amarillo" : "bg-white"}`}>
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{p.nombre}</p>
                    <p className="truncate text-sm text-texto-2">
                      {p.correo}
                      {p.whatsapp && ` · +${p.whatsapp}`}
                    </p>
                    {p.negocio && <p className="truncate text-sm text-texto-2">{p.negocio}</p>}
                  </div>
                  <span className="rounded-full bg-gris-50 px-3 py-1 text-xs font-bold">
                    {p.conCuenta ? t.adminEstadoCuenta : p.invitada ? t.adminEstadoInvitada : t.adminEstadoEspera}
                  </span>
                </div>
                {p.descuento && (
                  <p className="text-sm">
                    <span className="font-bold">{t.adminDescuento}:</span> {descuentoEnTexto(p.descuento)}
                  </p>
                )}
                {p.invitada && p.token && (
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-bold" htmlFor={`enlace-${p.id}`}>
                      {t.adminEnlace}
                      {p.vence && <span className="font-normal text-texto-2"> · {t.adminVence(formatearFecha(p.vence))}</span>}
                    </label>
                    <input id={`enlace-${p.id}`} readOnly value={sitioUrl(`/lista/${p.token}`)} className={`${campo} w-full font-mono text-xs`} />
                  </div>
                )}
                {!p.conCuenta && (
                  <div className="flex flex-wrap items-end gap-2">
                    <form action={invitarAction} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={p.id} />
                      <label className="flex flex-col gap-1 text-xs font-bold">
                        {t.adminTipo}
                        <select name="tipo" defaultValue={p.descuento?.tipo ?? ""} className={campo}>
                          <option value="">{t.adminTipoNinguno}</option>
                          <option value="porcentaje">{t.adminTipoPorcentaje}</option>
                          <option value="monto">{t.adminTipoMonto}</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1 text-xs font-bold">
                        {t.adminValor}
                        <input name="valor" inputMode="decimal" defaultValue={p.descuento?.valor ?? ""} className={`${campo} w-20`} />
                      </label>
                      <label className="flex flex-col gap-1 text-xs font-bold">
                        {t.adminMeses}
                        <input name="meses" inputMode="numeric" defaultValue={p.descuento?.meses ?? ""} className={`${campo} w-32`} />
                      </label>
                      <button type="submit" className={`${estiloBoton("primario")} h-10 px-4 text-sm`}>
                        {p.invitada ? t.adminReinvitar : t.adminInvitar}
                      </button>
                    </form>
                    <form action={quitarAction}>
                      <input type="hidden" name="id" value={p.id} />
                      <button type="submit" className={`${estiloBoton("secundario")} h-10 px-4 text-sm`}>
                        {t.adminQuitar}
                      </button>
                    </form>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
