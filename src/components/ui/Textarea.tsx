import type { ComponentProps } from "react";

/** El campo de texto largo de la marca: mismo borde y radio que `Field`. */
export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`rounded-2xl border border-borde-campo bg-superficie px-5 py-3 text-base text-teal-oscuro transition-colors placeholder:text-texto-2/80 focus:border-primary focus:outline-none ${className}`}
      {...props}
    />
  );
}
