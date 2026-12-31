"use client";

import { useId, useState } from "react";
import { digitosLocales, telefonoElSalvador } from "@/domain";

const inputPanel =
  "h-12 min-w-0 flex-1 rounded-r-2xl border border-linea bg-superficie px-3.5 text-base tabular-nums outline-none focus:border-primary";
const inputVitrina =
  "h-12 min-w-0 flex-1 rounded-r-2xl border border-linea bg-superficie px-4 text-base tabular-nums placeholder:text-texto-2/60 focus:border-primary";

const inputOscura =
  "h-12 min-w-0 flex-1 rounded-r-2xl border border-white/25 bg-white/10 pl-3 pr-5 text-base tabular-nums text-white outline-none transition-colors placeholder:text-white/45 focus:border-lima-9 focus:bg-white/[0.14] focus:shadow-[0_0_0_3px_rgb(200_241_105/0.25)]";

/** WhatsApp de El Salvador: el +503 va fijo y el campo solo acepta los 8 números. */
export function CampoTelefono({
  etiqueta,
  name = "telefono",
  defaultValue = "",
  value,
  onChange,
  required,
  placeholder = "7000 1234",
  ayuda,
  variante = "panel",
}: {
  etiqueta: string;
  name?: string;
  defaultValue?: string;
  value?: string;
  onChange?: (digitos: string) => void;
  required?: boolean;
  placeholder?: string;
  ayuda?: string;
  variante?: "panel" | "vitrina" | "oscura";
}) {
  const id = useId();
  const [interno, setInterno] = useState(() => (telefonoElSalvador(defaultValue) ? digitosLocales(defaultValue) : ""));
  const digitos = value !== undefined ? digitosLocales(value) : interno;

  function poner(crudo: string) {
    const limpio = digitosLocales(crudo);
    if (value === undefined) setInterno(limpio);
    onChange?.(limpio);
  }

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className={variante === "oscura" ? "text-[13px] font-semibold text-white/70" : "text-sm font-medium"}>
        {etiqueta}
      </label>
      <span className="flex">
        <span className={`flex items-center border border-r-0 text-base font-medium ${variante === "oscura" ? "h-12 rounded-l-2xl border-white/25 bg-white/[0.16] pl-5 pr-3 text-white/70" : "h-12 rounded-l-2xl border-linea bg-superficie-2 px-3 text-texto-2"}`}>
          +503
        </span>
        <input
          id={id}
          name={name}
          type="text"
          inputMode="numeric"
          autoComplete="tel-national"
          autoCorrect="off"
          spellCheck={false}
          required={required}
          pattern="[0-9]{8}"
          title={ayuda}
          value={digitos}
          placeholder={placeholder}
          onBeforeInput={(e) => {
            const ev = e.nativeEvent as InputEvent;
            if (ev.inputType === "insertFromPaste" || ev.inputType === "insertFromDrop") return;
            if (ev.data && /\D/.test(ev.data)) e.preventDefault();
          }}
          onChange={(e) => poner(e.target.value)}
          className={variante === "oscura" ? inputOscura : variante === "vitrina" ? inputVitrina : inputPanel}
        />
      </span>
    </div>
  );
}
