import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";
import { textos } from "@/lib/textos";

// Entrar y crear negocio no tienen nada que indexar: la landing es la puerta pública.
export const metadata: Metadata = { robots: { index: false, follow: true } };

// Las pantallas de acceso son un formulario centrado sobre el fondo claro de la marca.
export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col bg-lima-1 px-6 py-6 dark:bg-fondo md:px-10 md:py-8">
      <header className="flex items-center justify-between">
        <Link href="/" aria-label={textos.nombre}>
          <Logo />
        </Link>
        <nav className="flex items-center gap-6 text-sm font-medium text-texto-2">
          <Link href="/" className="hover:text-tinta-12">
            {textos.acceso.inicio}
          </Link>
          <Link href="/marketplace" className="hover:text-tinta-12">
            {textos.acceso.marketplace}
          </Link>
        </nav>
      </header>
      <main className="m-auto flex w-full max-w-sm flex-col gap-7 py-10 has-[[data-ancho=amplio]]:max-w-2xl">{children}</main>
    </div>
  );
}
