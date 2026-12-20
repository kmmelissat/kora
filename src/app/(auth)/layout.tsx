import type { Metadata } from "next";
import Link from "next/link";
import { PanelVisual } from "@/features/auth/ui/PanelVisual";
import { Icon } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { textos } from "@/lib/textos";

const pastilla =
  "inline-flex h-11 items-center gap-2 rounded-full bg-tinta-2 px-5 font-medium text-teal-oscuro transition-colors hover:bg-tinta-3 dark:bg-noche-3 dark:hover:bg-noche-4";

// Entrar y crear negocio no tienen nada que indexar: la landing es la puerta pública.
export const metadata: Metadata = { robots: { index: false, follow: true } };

// Las pantallas de acceso comparten marco: el panel de color a la izquierda y el formulario, en una sola columna, a la derecha.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="grid min-h-dvh bg-superficie md:h-dvh md:grid-cols-[2fr_3fr] md:gap-3 md:p-3">
      <main className="flex min-h-0 flex-col overflow-y-auto px-6 py-6 md:px-12 md:py-8">
        {/* Arriba, la navegación: volver a la landing a la izquierda y el Marketplace a la derecha */}
        <nav className="flex items-center justify-between">
          <Link href="/" className={`${pastilla} pl-4`}>
            <Icon nombre="atras" className="size-[18px]" />
            {textos.acceso.inicio}
          </Link>
          <Link href="/marketplace" className={`${pastilla} pr-4`}>
            {textos.acceso.marketplace}
            <Icon nombre="tienda" className="size-[18px]" />
          </Link>
        </nav>
        {/* En el centro, solo el logo y el formulario, alineados al mismo borde */}
        <div className="m-auto flex w-full max-w-md flex-col gap-10 py-10 has-[[data-ancho=amplio]]:max-w-2xl">
          <Link href="/" aria-label={textos.nombre} className="self-start">
            <Logo />
          </Link>
          {children}
        </div>
      </main>
      <PanelVisual />
    </div>
  );
}
