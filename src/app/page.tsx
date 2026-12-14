import type { Metadata } from "next";
import { Portada as Landing } from "@/features/landing/ui/Portada";
import { JsonLd } from "@/lib/jsonld";
import { urlSitio } from "@/lib/sitio";
import { createClient } from "@/lib/supabase/server";
import { textos } from "@/lib/textos";

export const metadata: Metadata = {
  title: { absolute: textos.landing.titulo },
  description: textos.landing.descripcion,
  keywords: [...textos.landing.palabrasClave],
  alternates: { canonical: "/" },
  openGraph: { title: textos.landing.titulo, description: textos.landing.descripcion, url: "/", locale: "es_SV", type: "website" },
  twitter: { card: "summary_large_image", title: textos.landing.titulo, description: textos.landing.descripcion },
  robots: { index: true, follow: true },
};

// Datos estructurados: qué es Kora (una aplicación gratis para empezar), para los buscadores.
const datosEstructurados = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: textos.nombre,
  description: textos.landing.descripcion,
  url: urlSitio,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  inLanguage: "es",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

// La portada se ve sin sesión.
export default async function Portada() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();

  return (
    <>
      <JsonLd datos={datosEstructurados} />
      <Landing conSesion={Boolean(data?.claims)} />
    </>
  );
}
