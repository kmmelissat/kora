import type { Metadata } from "next";
import Link from "next/link";
import { PanelVisual } from "@/features/auth/ui/PanelVisual";
import { Logo } from "@/components/ui/Logo";
import { textos } from "@/lib/textos";

// Entrar y crear negocio no tienen nada que indexar: la landing es la puerta pública.
export const metadata: Metadata = { robots: { index: false, follow: true } };

// Las pantallas de acceso comparten marco: el formulario a la izquierda y, a la derecha, el panel de color con Kori.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh bg-superficie md:h-dvh md:grid-cols-2 md:gap-3 md:p-3">
      <main className="flex min-h-0 flex-col overflow-y-auto px-6 py-6 md:px-10">
        <Link href="/" aria-label={textos.nombre} className="self-start">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center gap-6 py-8 has-[[data-ancho=amplio]]:max-w-2xl">{children}</div>
      </main>
      <PanelVisual />
    </div>
  );
}
