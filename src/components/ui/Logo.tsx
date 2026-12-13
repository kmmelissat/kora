import { textos } from "@/lib/textos";

/**
 * El logo de Kora: la moneda y la palabra dibujada (public/kora). `claro` es la versión en blanco, para fondos oscuros.
 * Dentro de un contenedor con `group` y `data-cerrado` queda solo el iso.
 */
export function Logo({ className = "", claro = false }: { className?: string; claro?: boolean }) {
  return (
    <span className={`inline-flex items-center ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={claro ? "/kora/logo-blanco.svg" : "/kora/logo.svg"} alt="" aria-hidden="true" className={`h-10 w-auto shrink-0 group-data-[cerrado]:hidden ${claro ? "" : "dark:hidden"}`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {!claro && <img src="/kora/logo-blanco.svg" alt="" aria-hidden="true" className="hidden h-10 w-auto shrink-0 dark:block dark:group-data-[cerrado]:hidden" />}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/kori-moneda.svg" alt="" aria-hidden="true" className="hidden size-10 shrink-0 group-data-[cerrado]:block" />
      <span className="sr-only">{textos.nombre}</span>
    </span>
  );
}
