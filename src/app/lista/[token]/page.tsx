import type { Metadata } from "next";
import { connection } from "next/server";
import { Logo } from "@/components/ui/Logo";
import { ButtonLink } from "@/components/ui/Button";
import { PoseKori } from "@/components/ui/PoseKori";
import { Pie } from "@/components/ui/Pie";
import { TARJETA } from "@/components/ui/tarjeta";
import { descuentoEnTexto } from "@/features/joinlist/descuentoTexto";
import { esTokenJoinlist, verInvitacionJoinlist } from "@/features/joinlist/repositorio";
import { ReclamarLugar } from "@/features/joinlist/ui/ReclamarLugar";
import { createPublicClient } from "@/lib/supabase/publico";
import { createClient } from "@/lib/supabase/server";
import { textos } from "@/lib/textos";

const t = textos.joinlist;

// El enlace es privado: no debe aparecer en buscadores.
export const metadata: Metadata = { title: t.paginaTitulo, robots: { index: false, follow: false } };

export default function ListaPage({ params }: PageProps<"/lista/[token]">) {
  return <Lista params={params} />;
}

async function Lista({ params }: Pick<PageProps<"/lista/[token]">, "params">) {
  await connection();
  const { token } = await params;
  const info = esTokenJoinlist(token) ? await verInvitacionJoinlist(createPublicClient(), token) : null;

  return (
    <div className="flex min-h-dvh flex-col bg-gris-50">
      <main className="flex-1 px-4 py-10">
        <div className="mx-auto flex w-full max-w-md flex-col justify-center gap-6">
          <Logo />
          <div className="relative mt-10">
            <PoseKori nombre="saluda" className="absolute -top-[4.25rem] right-6 w-24" />
            {!info ? (
              <div className={`${TARJETA} flex flex-col gap-2 bg-chip-amarillo`}>
                <h1 className="text-xl font-bold">{t.invalidaTitulo}</h1>
                <p>{t.invalida}</p>
              </div>
            ) : (
              <div className={`${TARJETA} flex flex-col gap-5 bg-superficie shadow-xs`}>
                <div className="flex flex-col gap-2">
                  <h1 className="text-2xl font-bold leading-tight">{t.hola(info.nombre)}</h1>
                  <p>{t.tuLugar}</p>
                </div>
                {info.descuento && (
                  <div className="flex flex-col gap-0.5 rounded-2xl bg-chip-amarillo p-4">
                    <p className="text-sm font-medium text-texto-2">{t.descuentoEtiqueta}</p>
                    <p className="text-lg font-bold">{descuentoEnTexto(info.descuento)}</p>
                  </div>
                )}
                <Acceso token={token} />
              </div>
            )}
          </div>
        </div>
      </main>
      <Pie />
    </div>
  );
}

async function Acceso({ token }: { token: string }) {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) return <ReclamarLugar token={token} />;
  return (
    <div className="flex flex-col gap-2">
      <ButtonLink href={`/login?next=${encodeURIComponent(`/lista/${token}`)}`} variante="mango" className="self-start">
        {t.entrar}
      </ButtonLink>
      <p className="text-sm text-texto-2">{t.entrarAyuda}</p>
    </div>
  );
}
