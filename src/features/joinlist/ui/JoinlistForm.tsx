"use client";

import { useActionState, useEffect, type CSSProperties } from "react";
import { Button } from "@/components/ui/Button";
import { CampoTelefono } from "@/components/ui/CampoTelefono";
import { MensajeError } from "@/components/ui/MensajeError";
import { rastrear } from "@/lib/analitica";
import { textos } from "@/lib/textos";
import { unirseAction, type EstadoUnirse } from "../actions/unirse";
import { CAMPO_SENUELO } from "../formulario";

const t = textos.joinlist;
// Papelitos que salen disparados cuando alguien queda anotada: hacia dónde, cuánto giran y de qué color (los de la marca)
const CONFETI = [
  ["var(--color-lima-9)", -120, -90, 200],
  ["var(--color-violeta-9)", 110, -110, -160],
  ["var(--color-turquesa-9)", -60, -140, 300],
  ["var(--color-celeste-9)", 150, -50, 120],
  ["var(--color-lima-9)", 70, -150, -240],
  ["var(--color-violeta-7)", -150, -40, 180],
  ["var(--color-turquesa-9)", 20, -170, -90],
  ["var(--color-celeste-9)", -100, -130, 260],
  ["var(--color-lima-9)", 130, -120, -200],
  ["var(--color-violeta-9)", -30, -110, 140],
].map(([color, dx, dy, giro], i) => ({ color: String(color), estilo: { "--dx": `${dx}px`, "--dy": `${dy}px`, "--giro": `${giro}deg`, animationDelay: `${0.15 + i * 0.03}s` } as CSSProperties }));
const campo = "h-12 w-full rounded-[14px] border border-linea bg-superficie px-4 text-base outline-none focus:border-primary";

/** El formulario de la joinlist para la landing. */
export function JoinlistForm() {
  const [estado, accion, pendiente] = useActionState<EstadoUnirse, FormData>(unirseAction, {});

  // Mide el envío exitoso desde el navegador (el del servidor, `joinlist_anotada`, vive en unirse.ts)
  useEffect(() => {
    if (estado.listo) rastrear("lista_espera_enviada", { ruta: window.location.pathname });
  }, [estado.listo]);

  if (estado.listo) {
    return (
      <div role="status" className="relative flex min-h-[220px] flex-col justify-center gap-1 overflow-hidden">
        <p className="text-xl font-bold">{t.listoTitulo}</p>
        <p className="text-texto-2">{t.listo}</p>
        <span aria-hidden="true" className="sello-anotada absolute right-2 top-2 grid size-[104px] place-items-center rounded-full border-[3px] border-dashed border-primary text-center text-[13px] font-extrabold uppercase leading-tight tracking-wide text-primary">
          {t.listoTitulo}
        </span>
        <span aria-hidden="true" className="pointer-events-none absolute right-12 top-12">
          {CONFETI.map((c, i) => (
            <span key={i} className="confeti absolute size-2 rounded-[2px]" style={{ ...c.estilo, backgroundColor: c.color }} />
          ))}
        </span>
      </div>
    );
  }

  return (
    <form action={accion} data-formulario="joinlist" className="relative flex flex-col gap-4">
      <div aria-hidden="true" className="absolute -left-[9999px] size-px overflow-hidden">
        <label>
          Sitio web
          <input name={CAMPO_SENUELO} tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <label className="flex flex-col gap-1.5 font-medium">
        {t.nombre}
        <input name="nombre" required maxLength={80} autoComplete="name" className={campo} />
      </label>
      <label className="flex flex-col gap-1.5 font-medium">
        {t.correo}
        <input name="correo" type="email" required maxLength={120} autoComplete="email" className={campo} />
      </label>
      <CampoTelefono etiqueta={t.whatsapp} name="whatsapp" variante="vitrina" />
      <label className="flex flex-col gap-1.5 font-medium">
        {t.negocio}
        <input name="negocio" maxLength={200} placeholder={t.negocioEjemplo} className={campo} />
      </label>
      <MensajeError>{estado.error}</MensajeError>
      <Button type="submit" variante="mango" disabled={pendiente} className="self-start">
        {pendiente ? t.enviando : t.enviar}
      </Button>
    </form>
  );
}
