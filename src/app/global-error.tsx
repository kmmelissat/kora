"use client";

import { Cal_Sans, DM_Sans } from "next/font/google";
import { useEffect } from "react";
import { PantallaCaida } from "@/components/ui/PantallaCaida";
import { textos } from "@/lib/textos";
import "./globals.css";

const t = textos.errores;

const calSans = Cal_Sans({ subsets: ["latin"], weight: "400", variable: "--font-cal-sans" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

// Último recurso: si falla hasta el layout raíz. Reemplaza toda la página, por eso trae su propio <html> y no usa el layout.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es" className={`${calSans.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <title>{`${t.titulo} · ${textos.nombre}`}</title>
        <PantallaCaida error={error} retry={retry} />
      </body>
    </html>
  );
}
