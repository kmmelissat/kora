import type { Metadata } from "next";
import { Suspense } from "react";
import { Migas } from "@/components/nav/Migas";
import { ArribaConDatos, ArribaSinDatos, BarraConDatos, BarraSinDatos } from "@/components/nav/BarraConDatos";
import { CarcasaKora } from "@/components/nav/CarcasaKora";
import { PanelContenido } from "@/components/nav/PanelContenido";
import { RequiereNegocio } from "@/components/nav/RequiereNegocio";
import { textos } from "@/lib/textos";

// El panel es privado: los buscadores no lo indexan.
export const metadata: Metadata = {
  title: { default: textos.nombre, template: `${textos.nombre} | %s` },
  robots: { index: false, follow: false },
};

// La barra lateral y el panel redondeado donde va cada pantalla. Cada pantalla pone su propio encabezado.
export default function PanelLayout({ children }: LayoutProps<"/">) {
  return (
    <CarcasaKora
      barra={
        <Suspense fallback={<BarraSinDatos />}>
          <BarraConDatos />
        </Suspense>
      }
      arriba={
        <Suspense fallback={<ArribaSinDatos />}>
          <ArribaConDatos />
        </Suspense>
      }
    >
      <PanelContenido>
        <Migas />
        <RequiereNegocio />
        {children}
      </PanelContenido>
    </CarcasaKora>
  );
}
