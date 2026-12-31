"use client";

import { useState } from "react";
import type { Cuenta, Tarjeta } from "@/domain";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { textos } from "@/lib/textos";
import { CAMPO_PAGO_COMPRA } from "@/features/gestion/campos";
import { opcionesDePago } from "@/features/gestion/elegirCuenta";

const t = textos.gestion.compra;

/** "¿De dónde salió el dinero?": sirve para que la cuenta elegida de Gestión baje sola al comprar mercadería. */
export function LugarDeCompra({ cuentas, tarjetas = [], conTitulo = true }: { cuentas: readonly Cuenta[]; tarjetas?: readonly Tarjeta[]; /** false si la pregunta ya es el título de la tarjeta que lo envuelve: sigue como etiqueta para lectores de pantalla */ conTitulo?: boolean }) {
  const [cuenta, setCuenta] = useState("");
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className={conTitulo ? "mb-1 text-sm font-medium" : "sr-only"}>{t.titulo}</legend>
      <div className="flex flex-wrap gap-2">
        {[{ valor: "", etiqueta: t.noAnoto }, ...opcionesDePago(cuentas, tarjetas)].map((o) => (
          <OpcionRadio key={o.valor || "ninguno"} name={CAMPO_PAGO_COMPRA} value={o.valor} checked={cuenta === o.valor} onChange={() => setCuenta(o.valor)} titulo={o.etiqueta} />
        ))}
      </div>
      <p className="text-sm text-texto-2">{tarjetas.length > 0 ? t.ayudaConTarjeta : t.ayuda}</p>
    </fieldset>
  );
}
