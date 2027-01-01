import type { ReactNode } from "react";
import { PoseKori, type NombrePose } from "@/components/ui/PoseKori";
import { textos } from "@/lib/textos";

const t = textos.productos.form.costoFicha.resumen;

/** Cómo va lo que Kori cuenta: el color del brillo del borde. Mientras piensa es violeta y lima; con la cuenta hecha, verde, ámbar o coral. */
export type BrilloKori = "piensa" | "bien" | "poco" | "pierde";

/**
 * La tarjeta de «Cuánto ganas»: Kori hace la cuenta y la dice en una frase, y debajo van los números y sus consejos.
 * Es de vidrio con un brillo en el borde; el color del brillo dice cómo va (bien, poco o pierdes dinero).
 */
export function TarjetaKori({
  frase,
  pose,
  brillo = "piensa",
  children,
}: {
  /** Lo que Kori dice; sin frase (vacía) la tarjeta solo muestra la cuenta y los consejos */
  frase?: string;
  pose: NombrePose;
  brillo?: BrilloKori;
  children?: ReactNode;
}) {
  return (
    <div
      aria-live="polite"
      className={`kori-vidrio kori-vidrio-fijo kori-brillo-${brillo} flex min-w-0 flex-col gap-3 rounded-tarjeta p-4 md:p-5`}
    >
      {/* Kori de cuerpo entero, sin círculo: va en la esquina de la tarjeta y cambia de pose según cómo va la cuenta */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 pt-1">
          <h2 className="text-lg font-semibold leading-tight">{t.titulo}</h2>
          <p className="text-xs text-texto-2">{t.koriCalcula}</p>
        </div>
        <PoseKori nombre={pose} className="-mt-2 -mr-1 w-[4.5rem] shrink-0" />
      </div>
      {frase && <p className="text-sm font-medium leading-snug">{frase}</p>}
      {children}
    </div>
  );
}
