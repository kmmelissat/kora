import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { textos } from "@/lib/textos";
import { LoginForm } from "@/features/auth/ui/LoginForm";

export const metadata: Metadata = { title: textos.acceso.titulo };

const t = textos.acceso;

export default function LoginPage() {
  return (
    <>
      <div className="flex flex-col gap-2 text-center">
        <h1 className="font-heading text-3xl leading-tight tracking-tight">{t.titulo}</h1>
        <p className="text-texto-2">{t.descripcion}</p>
      </div>
      {/* useSearchParams necesita su Suspense con Cache Components */}
      <Suspense>
        <LoginForm />
      </Suspense>
      {/* En el celular no se ve el panel con la flecha al Marketplace: queda el enlace */}
      <Link href="/marketplace" className="text-center text-sm font-medium text-teal-oscuro underline md:hidden">
        {t.explorar}
      </Link>
      <p className="text-center text-sm text-texto-2">
        {t.privacidad}{" "}
        <Link href="/privacidad" className="underline">
          {t.privacidadEnlace}
        </Link>{" "}
        {t.y}{" "}
        <Link href="/terminos" className="underline">
          {t.terminosEnlace}
        </Link>
        .
      </p>
    </>
  );
}
