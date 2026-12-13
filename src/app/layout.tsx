import type { Metadata, Viewport } from "next";
import { Cal_Sans, DM_Sans } from "next/font/google";
import { AnaliticaProvider } from "@/components/AnaliticaProvider";
import { IosGuard } from "@/components/IosGuard";
import { ConfirmarProvider } from "@/components/ui/Confirmar";
import { ToastProvider } from "@/components/ui/Toast";
import { urlSitio } from "@/lib/sitio";
import { textos } from "@/lib/textos";
import "./globals.css";

const calSans = Cal_Sans({ subsets: ["latin"], weight: "400", variable: "--font-cal-sans" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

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
    <html lang="es" suppressHydrationWarning className={`${calSans.variable} ${dmSans.variable} h-full antialiased`}>
      <body className="min-h-full">
        <IosGuard />
        <AnaliticaProvider />
        <ToastProvider>
          <ConfirmarProvider>{children}</ConfirmarProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
