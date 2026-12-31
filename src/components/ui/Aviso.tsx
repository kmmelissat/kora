import type { ReactNode } from "react";
import { Icon, type NombreIcono } from "./Icon";

const TIPOS = {
  /** Gris: dice cómo quedó algo, no pide nada. */
  info: { clase: "bg-superficie-2 text-texto-2", icono: "info" },
  /** Verde: algo salió bien y conviene saberlo. */
  ok: { clase: "bg-estado-ok-fondo text-estado-ok-texto", icono: "check" },
  /** Ámbar: solo para lo que de verdad hay que mirar (algo que se rompe o que no va a funcionar). */
  alerta: { clase: "bg-estado-aviso-fondo text-estado-aviso-texto font-medium", icono: "alerta" },
  /** Rojo: algo falló o no se puede seguir. */
  error: { clase: "bg-estado-error-fondo text-estado-error-texto font-medium", icono: "alerta" },
} as const satisfies Record<string, { clase: string; icono: NombreIcono }>;

/**
 * Una línea que explica o advierte dentro de un formulario o una pantalla (kit, "Avisos"): fondo suave del tono, texto
 * del mismo tono, sin borde, con su ícono.
 */
export function Aviso({ tipo = "info", children }: { tipo?: keyof typeof TIPOS; children: ReactNode }) {
  const t = TIPOS[tipo];
  return (
    <p role={tipo === "error" ? "alert" : "status"} className={`flex items-start gap-2.5 rounded-xl px-3.5 py-3 text-base ${t.clase}`}>
      <Icon nombre={t.icono} className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
