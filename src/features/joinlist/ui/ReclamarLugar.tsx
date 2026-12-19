"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/Button";
import { MensajeError } from "@/components/ui/MensajeError";
import { textos } from "@/lib/textos";
import { reclamarAction, type EstadoReclamar } from "../actions/reclamar";

const t = textos.joinlist;

export function ReclamarLugar({ token }: { token: string }) {
  const [estado, accion, pendiente] = useActionState<EstadoReclamar>(reclamarAction.bind(null, token), {});
  return (
    <form action={accion} className="flex flex-col gap-3">
      <MensajeError>{estado.error}</MensajeError>
      <Button type="submit" variante="mango" disabled={pendiente} className="self-start">
        {pendiente ? t.reclamando : t.reclamar}
      </Button>
    </form>
  );
}
