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
      <div className="flex flex-col gap-2">
        <h1 className="font-heading text-4xl leading-tight tracking-tight">{t.titulo}</h1>
        <p className="text-lg text-texto-2">{t.bienvenida}</p>
      </div>
      {/* useSearchParams necesita su Suspense con Cache Components */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="text-sm leading-relaxed text-texto-2">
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
