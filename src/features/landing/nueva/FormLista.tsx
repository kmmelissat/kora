"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CAMPO_SENUELO } from "@/features/catalog/formularios";
import { landingNueva } from "@/lib/textos/landingNueva";
import { unirmeALaLista, type EstadoLista } from "./accion";

const t = landingNueva.lista;

export function FormLista() {
  const [estado, enviar, enviando] = useActionState<EstadoLista, FormData>(unirmeALaLista, {});
  if (estado.listo) {
    return (
      <p role="status" className="rounded-full bg-accent px-6 py-4 text-center font-semibold text-accent-foreground">
        {t.listo}
      </p>
    );
  }
  return (
    <form action={enviar} data-formulario="lista_espera" className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor="correo-lista" className="sr-only">
          {t.correo}
        </label>
        <input
          id="correo-lista"
          name="correo"
          type="email"
          required
          autoComplete="email"
          placeholder={t.correo}
          defaultValue={estado.correo}
          aria-invalid={!!estado.error}
          aria-describedby="ayuda-lista"
          className="h-14 w-full min-w-0 shrink-0 sm:w-auto sm:flex-1 rounded-full border border-white/30 bg-white px-6 text-base text-tinta-12"
        />
        <input name={CAMPO_SENUELO} tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
        <button type="submit" disabled={enviando} className="h-14 rounded-full bg-accent px-8 text-base font-bold text-accent-foreground disabled:opacity-60">
          {enviando ? t.enviando : t.enviar}
        </button>
      </div>
      <p id="ayuda-lista" role="status" className="mt-3 text-sm text-white">
        {estado.error ? <span className="font-semibold text-lima-7">{estado.error}</span> : t.privacidad}{" "}
        <Link href="/privacidad" className="underline">
          {t.enlacePrivacidad}
        </Link>
      </p>
    </form>
  );
}
