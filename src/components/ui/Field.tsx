import { useId, type ComponentProps } from "react";
import { limpiarSiNumero } from "@/lib/entrada";
import { CAMPO, ERROR_CAMPO, ETIQUETA_CAMPO } from "./camposKora";
import { Sugerido } from "./Sugerido";

type Props = { etiqueta: string; error?: string; sugerido?: boolean; etiquetaOculta?: boolean } & ComponentProps<"input">;

export function Field({ etiqueta, error, sugerido, etiquetaOculta, className = "", onChange, ...props }: Props) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={etiquetaOculta ? "sr-only" : ETIQUETA_CAMPO}>
        {etiqueta}
        {sugerido && <Sugerido />}
      </label>
      <input
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${CAMPO} ${className}`}
        {...props}
        onChange={(e) => {
          e.target.value = limpiarSiNumero(e.target.value, props.inputMode, props.type);
          onChange?.(e);
        }}
      />
      {error && (
        <p id={errorId} className={ERROR_CAMPO}>
          {error}
        </p>
      )}
    </div>
  );
}
