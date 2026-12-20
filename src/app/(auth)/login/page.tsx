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
        <h1 className="font-heading text-4xl leading-[1.1] tracking-tight">
          {t.titulo.replace(t.tituloResalta, "").trimEnd()}{" "}
          <span className="rounded-xl bg-lima-9 px-2 text-tinta-12 [box-decoration-break:clone]">{t.tituloResalta}</span>
        </h1>
        <p className="text-texto-2">{t.bienvenida}</p>
      </div>
      {/* useSearchParams necesita su Suspense con Cache Components */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p className="text-center text-sm leading-relaxed text-texto-2">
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
