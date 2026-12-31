import type { ComponentProps } from "react";
import { CAMPO_LARGO } from "./camposKora";

/** El campo de texto largo de la marca: mismo borde y radio que `Field`. */
export function Textarea({ className = "", ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      className={`${CAMPO_LARGO} ${className}`}
      {...props}
    />
  );
}
