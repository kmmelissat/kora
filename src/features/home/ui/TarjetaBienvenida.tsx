"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { BotonIconoLink } from "@/components/ui/BotonIcono";
import { Icon } from "@/components/ui/Icon";
import { PoseKori } from "@/components/ui/PoseKori";
import { useToast } from "@/components/ui/Toast";
import { urlSitio } from "@/lib/sitio";
import { textos } from "@/lib/textos";
import { useCompartirVitrina } from "../useCompartirVitrina";

const t = textos.inicio.bienvenida;
const dominio = urlSitio.replace(/^https?:\/\//, "");

/** Recién creado el negocio: un "¡Listo!" con la dirección de la vitrina a mano. Solo aparece al llegar desde Crear negocio. */
export function TarjetaBienvenida({ nombre, slug, conVitrina }: { nombre: string; slug: string; conVitrina: boolean }) {
  const router = useRouter();
  const { avisar } = useToast();
  const { copiar } = useCompartirVitrina(slug);
  const [copiado, setCopiado] = useState(false);

  async function copiarEnlace() {
    if (await copiar()) {
      avisar(textos.nav.enlaceCopiado, { tipo: "exito" });
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
      router.refresh();
    } else {
      avisar(textos.nav.enlaceNoCopiado, { tipo: "error" });
    }
  }

  return (
    <section
      role="region"
      aria-labelledby="bienvenida"
      className="relative overflow-hidden rounded-[24px] bg-accent p-6 text-accent-foreground motion-safe:animate-entra dark:border dark:border-border dark:bg-card dark:text-foreground md:p-8"
    >
      <div className="absolute right-3 top-3 z-10">
        <BotonIconoLink icono="x" etiqueta={t.cerrar} href="/inicio" />
      </div>
      <div className="relative z-10 flex flex-col gap-5 pr-10 sm:pr-48">
        <div className="flex flex-col gap-2">
          <h2 id="bienvenida" className="font-heading text-3xl leading-tight tracking-normal md:text-4xl">
            {t.listo} {nombre}!
          </h2>
          <p className="max-w-xl">{conVitrina ? t.texto : t.textoSinVitrina}</p>
        </div>
        {conVitrina && (
          <div className="flex max-w-xl flex-col gap-2">
            <span className="self-start text-sm font-semibold">{t.enlace}</span>
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <p className="flex h-12 min-w-0 items-center gap-1 rounded-full bg-card px-5 text-sm text-foreground">
                <span className="sr-only">{t.enlace}: </span>
                <span className="hidden shrink-0 text-muted-foreground sm:inline">{dominio}/c/</span>
                <span className="truncate font-semibold">{slug}</span>
              </p>
              <button
                type="button"
                onClick={copiarEnlace}
                className="inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-full bg-foreground px-6 font-semibold text-background hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2"
              >
                <Icon nombre={copiado ? "check" : "copiar"} className="size-4" />
                {copiado ? t.copiado : t.copiar}
              </button>
            </div>
          </div>
        )}
      </div>
      <PoseKori nombre="saluda" className="absolute -bottom-3 right-6 hidden w-36 motion-safe:animate-asomar sm:block" />
    </section>
  );
}
