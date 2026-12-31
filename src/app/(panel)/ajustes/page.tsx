import type { Route } from "next";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/nav/PageHeader";
import { Icon, type NombreIcono } from "@/components/ui/Icon";
import { CerrarSesion } from "@/features/auth/ui/CerrarSesion";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

export const metadata: Metadata = { title: textos.ajustes.titulo };

type Opcion = { href: Route; icono: NombreIcono; tono: string; titulo: string; texto: string; soloDuena?: boolean; soloGestion?: boolean };

const GRUPOS: { titulo: string; opciones: Opcion[] }[] = [
  {
    titulo: textos.ajustes.grupos.negocio,
    opciones: [
      { href: "/ajustes/resenas", icono: "estrella", tono: "bg-superficie-2 text-texto", titulo: textos.resenas.enlace, texto: textos.resenas.enlaceTexto },
      { href: "/ajustes/equipo", icono: "clientes", tono: "bg-superficie-2 text-texto", titulo: textos.equipo.enlace, texto: textos.equipo.enlaceTexto, soloDuena: true },
      { href: "/ajustes/exportar", icono: "subir", tono: "bg-superficie-2 text-texto", titulo: textos.exportar.enlace, texto: textos.exportar.enlaceTexto, soloGestion: true },
    ],
  },
  {
    titulo: textos.ajustes.grupos.ayuda,
    opciones: [{ href: textos.ayuda.ruta, icono: "info", tono: "bg-superficie-2 text-texto", titulo: textos.ayuda.enlace, texto: textos.ayuda.enlaceTexto }],
  },
];

const TARJETA_OPCION =
  "group flex min-h-20 items-center gap-4 rounded-tarjeta border border-linea bg-superficie p-4 transition-[border-color,box-shadow,transform] duration-[120ms] ease-kora hover:border-linea-fuerte hover:shadow-menu active:scale-[0.995]";

export default async function Page() {
  const { negocio } = await negocioActual();
  const esDuena = negocio.rol === "duena";
  return (
    <>
      <PageHeader titulo={textos.ajustes.titulo} descripcion={textos.ajustes.descripcion} />
      <div className="flex flex-col gap-6">
        {/* Lo principal de Ajustes, a lo ancho: pagos y envíos viven adentro de Mi tienda */}
        {esDuena && (
          <Link
            href="/ajustes/tienda"
            className={TARJETA_OPCION}
          >
            <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-estado-accion-fondo text-estado-accion-texto">
              <Icon nombre="tienda" className="size-6" />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="font-semibold">{textos.ajustes.tienda.enlace}</span>
              <span className="text-sm text-texto-2">{textos.ajustes.tienda.enlaceTexto}</span>
            </span>
            <Icon nombre="diagonal" className="size-5 shrink-0 text-texto-2 transition-colors group-hover:text-texto" />
          </Link>
        )}
        {GRUPOS.map((g) => {
          const opciones = g.opciones.filter((o) => (!o.soloDuena || esDuena) && (!o.soloGestion || negocio.puedeGestionar));
          if (!opciones.length) return null;
          return (
            <section key={g.titulo} aria-labelledby={`ajustes-${g.titulo}`} className="flex flex-col gap-2">
              <h2 id={`ajustes-${g.titulo}`} className="text-sm font-bold uppercase tracking-wide text-texto-2">
                {g.titulo}
              </h2>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                {opciones.map((o) => (
                  // Si una tarjeta queda sola en su fila, ocupa las dos columnas en vez de dejar un hueco
                  <li key={o.href} className="md:last:odd:col-span-2">
                    <Link href={o.href} className={TARJETA_OPCION}>
                      <span className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${o.tono}`}>
                        <Icon nombre={o.icono} className="size-6" />
                      </span>
                      <span className="flex min-w-0 flex-1 flex-col">
                        <span className="font-semibold">{o.titulo}</span>
                        <span className="text-sm text-texto-2">{o.texto}</span>
                      </span>
                      <Icon nombre="diagonal" className="size-5 shrink-0 text-texto-2 transition-colors group-hover:text-texto" />
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="mt-6 md:hidden">
        <CerrarSesion variante="completo" />
      </div>
    </>
  );
}
