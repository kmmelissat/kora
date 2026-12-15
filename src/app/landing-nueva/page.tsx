import type { Metadata } from "next";
import { preload } from "react-dom";
import { Pie } from "@/components/ui/Pie";
import { Landing } from "@/features/landing/nueva/Landing";
import { FOTO } from "@/features/landing/nueva/tipos";
import { JsonLd } from "@/lib/jsonld";
import { urlSitio } from "@/lib/sitio";
import { createClient } from "@/lib/supabase/server";
import { textos } from "@/lib/textos";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import { muestras } from "./muestras";

export const metadata: Metadata = {
  title: { absolute: t.titulo },
  description: t.descripcion,
  alternates: { canonical: "/landing-nueva" },
  openGraph: { title: t.titulo, description: t.descripcion, url: "/landing-nueva", locale: "es_SV", type: "website" },
  // Temporal: que los buscadores no la indexen mientras convive con la portada
  robots: { index: false, follow: false },
};

const datosEstructurados = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: textos.nombre,
  description: t.descripcion,
  url: `${urlSitio}/landing-nueva`,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "es",
};

export default async function LandingNueva() {
  // La foto más grande de la primera pantalla
  preload(FOTO, { as: "image", fetchPriority: "high" });
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <>
      <JsonLd datos={datosEstructurados} />
      <Landing muestras={muestras} conSesion={Boolean(data?.claims)} />
      <Pie />
    </>
  );
}
