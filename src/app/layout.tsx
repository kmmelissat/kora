import type { Metadata, Viewport } from "next";
import { Onest } from "next/font/google";
import { AnaliticaProvider } from "@/components/AnaliticaProvider";
import { IosGuard } from "@/components/IosGuard";
import { ConfirmarProvider } from "@/components/ui/Confirmar";
import { ToastProvider } from "@/components/ui/Toast";
import { ProveedorMovimiento } from "@/components/ui/ProveedorMovimiento";
import { urlSitio } from "@/lib/sitio";
import { textos } from "@/lib/textos";
import "./globals.css";

// Una sola familia, de peso variable: títulos en semibold, texto en regular.
const onest = Onest({ subsets: ["latin"], variable: "--font-onest" });

export const metadata: Metadata = {
  metadataBase: new URL(urlSitio),
  // Prueba de propiedad del sitio para Google Search Console (la pide la verificación de la marca de OAuth)
  verification: { google: "6VokPb3QI-Q7RfRYWbrtKr6KyvCsLj4T4HlDRuDVgtg" },
  title: { default: textos.nombre, template: `%s · ${textos.nombre}` },
  description: textos.descripcion,
  applicationName: textos.nombre,
  openGraph: { siteName: textos.nombre, locale: "es_SV", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#0e1f2b",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" suppressHydrationWarning className={`${onest.variable} h-full antialiased`}>
      <body className="min-h-full">
        <IosGuard />
        <AnaliticaProvider />
        <ProveedorMovimiento>
          <ToastProvider>
            <ConfirmarProvider>{children}</ConfirmarProvider>
          </ToastProvider>
        </ProveedorMovimiento>
      </body>
    </html>
  );
}
