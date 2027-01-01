"use client";

import { useId, useState } from "react";
import { textos } from "@/lib/textos";
import { Etiqueta, estiloCampo } from "./campos";
import { EscanerCodigo } from "./EscanerCodigo";

const t = textos.productos.form.barras;

/** El código de barras: se escribe, lo manda un lector USB (que actúa como teclado) o, en el celular, lo lee la cámara. */
export function CampoCodigoBarras({ inicial, error }: { inicial?: string; error?: string }) {
  const id = useId();
  const [codigo, setCodigo] = useState(inicial ?? "");
  return (
    <div className="flex flex-col gap-1.5">
      <Etiqueta htmlFor={id}>{t.etiqueta}</Etiqueta>
      <div className="flex items-center gap-2">
        <input
          id={id}
          name="codigo_barras"
          inputMode="numeric"
          maxLength={64}
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          placeholder={t.placeholder}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-ayuda` : undefined}
          title={t.ayuda}
          className={`${estiloCampo} min-w-0 flex-1`}
        />
        <EscanerCodigo onLeido={setCodigo} />
      </div>
      {/* Sin texto de ayuda a la vista: el campo ya dice «Escríbelo o escanéalo», y la nota del lector va en el título del campo */}
      {error && (
        <p id={`${id}-ayuda`} className="text-sm font-medium text-estado-error-texto">
          {error}
        </p>
      )}
    </div>
  );
}
