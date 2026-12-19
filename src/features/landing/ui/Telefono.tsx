import Image from "next/image";
import { textos } from "@/lib/textos";

const ej = textos.landing.ejemplos;

/** Foto de producto (las de public/landing/productos). El contenedor debe ser `relative` y recortar (`overflow-hidden`). */
export function Foto({ slug, tamanos = "160px", className = "" }: { slug: string; tamanos?: string; className?: string }) {
  return <Image src={`/landing/productos/${slug}.webp`} alt="" fill sizes={tamanos} className={`object-cover ${className}`} />;
}

export const fotoDe = (nombre: string) => ej.productos.find((p) => p.nombre === nombre)?.foto ?? ej.productos[0].foto;
