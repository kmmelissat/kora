import type { MetadataRoute } from "next";
import { textos } from "@/lib/textos";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: textos.nombre,
    short_name: textos.nombre,
    description: textos.descripcion,
    start_url: "/inicio",
    display: "standalone",
    background_color: "#f9fafa",
    theme_color: "#0e1f2b",
    lang: "es",
    icons: [
      { src: "/kora/icono-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/kora/icono-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
    ],
  };
}
