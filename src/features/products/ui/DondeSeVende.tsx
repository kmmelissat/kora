"use client";

import { useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { Interruptor } from "@/components/ui/Interruptor";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { useToast } from "@/components/ui/Toast";
import { CAMPO } from "@/components/ui/camposKora";
import { textos } from "@/lib/textos";
import { aFechaLocal } from "../fichaTienda";
import type { DatosTienda } from "./PanelTienda";
import { SeccionFicha } from "./SeccionFicha";

const t = textos.productos.form.dondeSeVende;
const d = textos.productos.form.tienda;

export type PublicarCuando = "ahora" | "programar";

/**
 * Todo lo de dónde se vende, en una sola tarjeta y sin repetir nada: la tienda en línea (si se muestra, cuándo se publica,
 * si se destaca y su enlace) y la caja del local. Los valores viajan como campos del formulario: "1" o "0" para los
 * interruptores, y «ahora» o «programar» más la fecha.
 */
export function DondeSeVende({
  tienda,
  conVariantes,
  visible,
  onVisible,
  venderEnCaja,
  onCaja,
  destacado,
  onDestacado,
  publicar,
  onPublicar,
  fecha,
  onFecha,
}: {
  tienda: DatosTienda;
  conVariantes: boolean;
  visible: boolean;
  onVisible: (v: boolean) => void;
  venderEnCaja: boolean;
  onCaja: (v: boolean) => void;
  destacado: boolean;
  onDestacado: (v: boolean) => void;
  publicar: PublicarCuando;
  onPublicar: (v: PublicarCuando) => void;
  /** «2026-01-15T09:30», en la hora de El Salvador */
  fecha: string;
  onFecha: (v: string) => void;
}) {
  const { avisar } = useToast();
  // El primer minuto que se puede elegir: se calcula una vez, al abrir la ficha
  const [minimo] = useState(() => aFechaLocal(new Date().toISOString()));
  // Las dos fechas son «año-mes-díaThora:minuto» de El Salvador: se comparan como texto
  const pasada = publicar === "programar" && fecha !== "" && fecha < minimo;
  const hayEnlace = Boolean(tienda.slug) && tienda.activa;
  const ruta = tienda.codigo ? `/c/${tienda.slug}/${tienda.codigo}` : null;

  async function copiar() {
    if (!ruta) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ruta}`);
      avisar(d.copiado, { tipo: "exito" });
    } catch {
      avisar(textos.productos.lista.noSeCopio, { tipo: "error" });
    }
  }

  return (
    <SeccionFicha titulo={t.titulo} ayuda={t.ayuda}>
      <input type="hidden" name="visible_en_tienda" value={visible ? "1" : "0"} />
      <input type="hidden" name="destacado_en_tienda" value={destacado && visible ? "1" : "0"} />
      <input type="hidden" name="vender_en_caja" value={venderEnCaja ? "1" : "0"} />

      <Interruptor titulo={d.mostrar} ayuda={visible ? d.mostrarAyuda : d.ocultoAyuda} activo={visible} onCambio={onVisible} />
      {conVariantes && <p className="-mt-2 text-sm text-texto-2">{d.variantes}</p>}
      {!hayEnlace && <p className="text-sm text-texto-2">{d.sinTienda}</p>}

      {visible && (
        <div className="flex flex-col gap-3 border-l-2 border-linea pl-4">
          <fieldset className="flex flex-col gap-2">
            <legend className="mb-1 text-sm font-medium">{t.publicar.titulo}</legend>
            <div className="flex flex-wrap gap-2">
              {(["ahora", "programar"] as const).map((c) => (
                <OpcionRadio key={c} name="publicar" value={c} checked={publicar === c} onChange={() => onPublicar(c)} titulo={t.publicar[c]} />
              ))}
            </div>
            {publicar === "programar" && (
              <div className="flex flex-col gap-1.5">
                <label htmlFor="publicar-en" className="text-sm font-medium">
                  {t.publicar.fecha}
                </label>
                <input
                  id="publicar-en"
                  type="datetime-local"
                  name="publicar_en"
                  min={minimo}
                  value={fecha}
                  onChange={(e) => onFecha(e.target.value)}
                  aria-invalid={pasada || undefined}
                  className={`${CAMPO} sm:max-w-64`}
                />
                <p className={`text-sm ${pasada ? "text-error" : "text-texto-2"}`}>{pasada ? t.publicar.errorPasada : t.publicar.ayuda}</p>
              </div>
            )}
          </fieldset>
          <Interruptor titulo={t.destacar.titulo} ayuda={t.destacar.ayuda} activo={destacado} onCambio={onDestacado} />
          {hayEnlace && (
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-medium">{d.enlace}</span>
              {ruta ? (
                <div className="flex flex-wrap items-center gap-3">
                  <BotonKora type="button" variante="secundario" onClick={copiar}>
                    <Icon nombre="copiar" className="size-4" />
                    {d.copiarEnlace}
                  </BotonKora>
                  {publicar === "ahora" && (
                    <a href={ruta} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                      {d.verEnTienda}
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-sm text-texto-2">{d.enlaceAlGuardar}</p>
              )}
            </div>
          )}
        </div>
      )}

      <div className="border-t border-linea pt-3">
        <Interruptor titulo={t.caja.titulo} ayuda={t.caja.ayuda} activo={venderEnCaja} onCambio={onCaja} />
      </div>
    </SeccionFicha>
  );
}
