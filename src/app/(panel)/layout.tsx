import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Suspense } from "react";
import { Migas } from "@/components/nav/Migas";
import { ArribaConDatos, ArribaSinDatos, BarraConDatos, BarraSinDatos } from "@/components/nav/BarraConDatos";
import { CarcasaKora } from "@/components/nav/CarcasaKora";
import { PanelContenido } from "@/components/nav/PanelContenido";
import { CLAVE_CERRADO } from "@/components/nav/menu";
import { RequiereNegocio } from "@/components/nav/RequiereNegocio";
import { textos } from "@/lib/textos";

// El panel es privado: los buscadores no lo indexan.
export const metadata: Metadata = {
  title: { default: textos.nombre, template: `${textos.nombre} | %s` },
  robots: { index: false, follow: false },
};

// La barra lateral y el panel redondeado donde va cada pantalla. Cada pantalla pone su propio encabezado.
export default async function PanelLayout({ children }: LayoutProps<"/">) {
  const cerradoInicial = (await cookies()).get(CLAVE_CERRADO)?.value === "1";
  return (
    <CarcasaKora
      cerradoInicial={cerradoInicial}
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
