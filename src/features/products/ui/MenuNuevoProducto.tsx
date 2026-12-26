"use client";

import type { Route } from "next";
import Link from "next/link";
import { useRef } from "react";
import type { Actividad } from "@/domain/index";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { estiloBoton, type VarianteBoton } from "@/components/ui/Button";
import { Ventana } from "@/components/ui/Ventana";
import { Icon, type NombreIcono } from "@/components/ui/Icon";
import { conBusqueda } from "@/lib/ruta";
import { textos } from "@/lib/textos";

const t = textos.productos.form.entrada;

type Camino = { href: Route; icono: NombreIcono; titulo: string; ayuda: string; tono: string };

const UNO: Camino = { href: "/productos/nuevo", icono: "productos", tono: "bg-violeta-3 text-violeta-11 dark:bg-violeta-12 dark:text-violeta-4", ...t.uno };
const COMPRA: Camino = { href: "/productos/lote", icono: "camara", tono: "bg-celeste-4 text-celeste-11 dark:bg-celeste-12 dark:text-celeste-4", ...t.compra };
const PREPARO: Camino = { href: conBusqueda("/productos/nuevo", "como=preparo"), icono: "balanza", tono: "bg-lima-5 text-lima-11 dark:bg-lima-12 dark:text-lima-5", ...t.preparo };
const ARCHIVO: Camino = { href: "/productos/importar", icono: "hoja", tono: "bg-turquesa-4 text-turquesa-11 dark:bg-turquesa-12 dark:text-turquesa-6", ...t.archivo };

/**
 * El botón «Nuevo producto» de la lista: abre una ventana con los caminos para cargar (uno, varios de una compra, algo que se
 * prepara, un archivo). Quien produce ve primero «Algo que preparo yo». Mide lo mismo que los demás botones de la barra.
 */
export function MenuNuevoProducto({
  actividad,
  variante = "primario",
  className = "",
  conBoton,
}: {
  actividad: Actividad;
  variante?: "primario" | "secundario";
  className?: string;
  /** Pinta el botón con los estilos de `Button` (lo que usan los botones del lado) en vez de los de `BotonKora` */
  conBoton?: VarianteBoton;
}) {
  const produce = actividad === "produzco" || actividad === "ambos";
  const caminos = produce ? [PREPARO, UNO, COMPRA, ARCHIVO] : [UNO, COMPRA, PREPARO, ARCHIVO];
  const ventana = useRef<HTMLDialogElement>(null);

  return (
    <>
      <button type="button" onClick={() => ventana.current?.showModal()} className={`${conBoton ? estiloBoton(conBoton) : estiloBotonKora(variante)} ${className}`}>
        <Icon nombre="mas" className={conBoton ? "size-5 shrink-0" : "size-4"} />
        {t.boton}
      </button>
      <Ventana ref={ventana} titulo={t.menu} ayuda={t.ayuda}>
        <ul className="-mx-2 flex flex-col">
          {caminos.map((c) => (
            <li key={c.titulo}>
              <Link
                href={c.href}
                onClick={() => ventana.current?.close()}
                className="flex items-center gap-4 rounded-tarjeta p-3 text-left transition-colors hover:bg-hover-claro dark:hover:bg-noche-4"
              >
                <span aria-hidden="true" className={`flex size-11 shrink-0 items-center justify-center rounded-full ${c.tono}`}>
                  <Icon nombre={c.icono} className="size-5" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col items-start text-left">
                  <span className="text-base font-semibold leading-snug">{c.titulo}</span>
                  <span className="text-sm text-texto-2">{c.ayuda}</span>
                </span>
                <Icon nombre="adelante" className="size-5 shrink-0 text-texto-2" />
              </Link>
            </li>
          ))}
        </ul>
      </Ventana>
    </>
  );
}
