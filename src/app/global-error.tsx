"use client";

import { Onest } from "next/font/google";
import { useEffect } from "react";
import { PantallaCaida } from "@/components/ui/PantallaCaida";
import { textos } from "@/lib/textos";
import "./globals.css";

const t = textos.errores;

const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

// Último recurso: si falla hasta el layout raíz. Reemplaza toda la página, por eso trae su propio <html> y no usa el layout.
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="es" className={`${onest.variable} h-full antialiased`}>
      <body className="min-h-full">
        <title>{`${t.titulo} · ${textos.nombre}`}</title>
        <PantallaCaida error={error} retry={retry} />
      </body>
    </html>
  );
}
