"use client";

import type { Route } from "next";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BotonKora, EnlaceKora } from "@/components/ui/BotonesKora";
import { BotonIcono } from "@/components/ui/BotonIcono";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { textos } from "@/lib/textos";

const l = textos.productos.form.estados.creado;

/**
 * Lo que se ve al terminar de guardar un producto: dice que ya está, qué sigue (copiar el enlace, agregar otro) y, si le falta
 * algo que importa, lo dice sin regañar. El costo es lo primero porque sin él no hay ganancia que mostrar.
 */
export function BannerCreado({
  nombre,
  enlace,
  tiendaDice,
  editarHref,
  faltaCosto,
  faltan,
}: {
  nombre: string;
  /** El enlace público del producto, si la tienda está activa */
  enlace: string | null;
  /** Lo que pasa con la tienda: se ve, está oculto o se publica después. Null si la tienda está apagada */
  tiendaDice: string | null;
  editarHref: Route;
  faltaCosto: boolean;
  /** Lo demás que le falta: «una foto», «la categoría» */
  faltan: string[];
}) {
  const [visible, setVisible] = useState(true);
  const { avisar } = useToast();
  // La señal del aviso viaja en la dirección (después de un redirect no hay otro lugar): se limpia para que un refresco no lo repita
  useEffect(() => {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("creado")) return;
    url.searchParams.delete("creado");
    window.history.replaceState(null, "", url.pathname + url.search);
  }, []);
  if (!visible) return null;

  async function copiar() {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${enlace}`);
      avisar(l.copiado, { tipo: "exito" });
    } catch {
      avisar(textos.productos.lista.noSeCopio, { tipo: "error" });
    }
  }

  return (
    <section aria-label={l.titulo(nombre)} className="flex flex-col gap-3 rounded-tarjeta bg-estado-ok-fondo p-4 text-estado-ok-texto">
      <div className="flex items-start gap-3">
        <Icon nombre="check" className="mt-0.5 size-5 shrink-0" />
        <div className="min-w-0 flex-1">
          <h2 className="text-base font-semibold leading-tight">{l.titulo(nombre)}</h2>
          {tiendaDice && <p className="mt-0.5 text-sm">{tiendaDice}</p>}
        </div>
        <BotonIcono icono="x" etiqueta={l.cerrar} variante="suave" tamano="chico" onClick={() => setVisible(false)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {enlace && (
          <BotonKora type="button" variante="secundario" onClick={copiar}>
            <Icon nombre="copiar" className="size-4" />
            {l.copiar}
          </BotonKora>
        )}
        <EnlaceKora href="/productos/nuevo" variante="secundario">
          <Icon nombre="mas" className="size-4" />
          {l.otro}
        </EnlaceKora>
      </div>
      {(faltaCosto || faltan.length > 0) && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-superficie p-3 text-texto">
          <div className="min-w-0 flex-1 text-sm">
            {faltaCosto && (
              <>
                <p className="font-semibold">{l.faltaCosto}</p>
                <p className="text-texto-2">{l.faltaCostoAyuda}</p>
              </>
            )}
            {faltan.length > 0 && <p className={faltaCosto ? "mt-1 text-texto-2" : "text-texto-2"}>{l.leFalta(faltan.join(" y "))}</p>}
          </div>
          <Link href={editarHref} className="text-sm font-semibold text-primary hover:underline">
            {faltaCosto ? l.ponerlo : textos.productos.editar.boton}
          </Link>
        </div>
      )}
    </section>
  );
}
