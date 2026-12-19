import type { Metadata } from "next";
import { JoinlistForm } from "@/features/joinlist/ui/JoinlistForm";
import { Landing } from "@/features/landing/ui/Landing";
import { urlSitio } from "@/lib/sitio";
import { textos } from "@/lib/textos";

const t = textos.landing;

export const metadata: Metadata = {
  title: { absolute: t.titulo },
  description: t.descripcion,
  keywords: [...t.palabrasClave],
  alternates: { canonical: "/" },
  openGraph: { title: t.titulo, description: t.descripcion, url: "/", type: "website", locale: "es_SV", siteName: textos.nombre },
  twitter: { card: "summary_large_image", title: t.titulo, description: t.descripcion },
};

// Datos estructurados: quién es Kora, el sitio y las preguntas frecuentes (los mismos textos que se ven en la página).
const datosEstructurados = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "Organization", name: textos.nombre, url: urlSitio, logo: `${urlSitio}/kora/icono-512.png` },
    { "@type": "WebSite", name: textos.nombre, url: urlSitio, inLanguage: "es-SV", description: t.descripcion },
    {
      "@type": "FAQPage",
      mainEntity: t.preguntas.items.map((p) => ({ "@type": "Question", name: p.pregunta, acceptedAnswer: { "@type": "Answer", text: p.respuesta } })),
    },
  ],
};

// La portada: una historia con un teléfono que cambia de pantalla al bajar, lo que más hace Kora, preguntas y, al final, la joinlist. Quien se apunta pasa a ser cuenta cuando la
// admin la invita (ver docs/FEATURES.md, "Joinlist").
export default function Portada() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(datosEstructurados).replace(/</g, "\\u003c") }} />
      <Landing formulario={<JoinlistForm />} />
    </>
  );
}
