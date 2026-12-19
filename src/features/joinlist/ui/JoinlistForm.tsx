"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { CampoTelefono } from "@/components/ui/CampoTelefono";
import { MensajeError } from "@/components/ui/MensajeError";
import { textos } from "@/lib/textos";
import { unirseAction, type EstadoUnirse } from "../actions/unirse";
import { CAMPO_SENUELO } from "../formulario";

const t = textos.joinlist;
const campo = "h-12 w-full rounded-[14px] border border-linea bg-superficie px-4 text-base outline-none focus:border-primary";

/** El formulario de la joinlist para la landing. */
export function JoinlistForm() {
  const [estado, accion, pendiente] = useActionState<EstadoUnirse, FormData>(unirseAction, {});

  if (estado.listo) {
    return (
      <div role="status" className="flex flex-col gap-1">
        <p className="text-xl font-bold">{t.listoTitulo}</p>
        <p className="text-texto-2">{t.listo}</p>
      </div>
    );
  }

  return (
    <form action={accion} className="relative flex flex-col gap-4">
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
