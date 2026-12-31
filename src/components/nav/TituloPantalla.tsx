"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { TITULOS } from "./titulos";

/** El h1 de una pantalla. En la portada de cada pestaña la barra de arriba ya lo dice: queda solo para lectores. */
export function TituloPantalla({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const repetido = TITULOS.some((x) => x.href === pathname);
  return (
    <h1 className={repetido ? "sr-only" : "text-2xl font-semibold tracking-tight"}>{children}</h1>
  );
}
