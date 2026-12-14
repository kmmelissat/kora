"use client";

import Image from "next/image";
import { Undo2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Icon } from "@/components/ui/Icon";
import { urlFoto } from "@/lib/fotos";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { agruparEnTarjetas, nombreCompleto, porcentajeDeRebaja, type Linea, type PromocionMostrador } from "../mostrador";
import type { ProductoMostrador } from "../repositorio";

const t = textos.mostrador;

const chip = "inline-flex h-6 items-center rounded-full px-2 text-xs font-medium";
/** El color de fondo de la foto cuando el producto no tiene: uno por nombre, estable entre ventas. */
const FONDOS = ["bg-ficha-rosa", "bg-ficha-celeste", "bg-ficha-amarillo", "bg-ficha-lila", "bg-ficha-verde"];
const fondoDe = (nombre: string) => FONDOS[[...nombre].reduce((s, c) => s + c.charCodeAt(0), 0) % FONDOS.length];

export function ProductosDelMostrador({
  todos,
  visibles,
  lineas,
  umbral,
  agregar,
}: {
  todos: ProductoMostrador[];
  visibles: ProductoMostrador[];
  lineas: Linea[];
  /** Con cuántas unidades se avisa que quedan pocas */
  umbral: number;
  agregar: (p: ProductoMostrador) => void;
}) {
  const tarjetas = useMemo(() => agruparEnTarjetas(visibles), [visibles]);
  const [claveAbierta, setClaveAbierta] = useState<string | null>(null);
  const abierta = tarjetas.find((g) => g.clave === claveAbierta && g.miembros.length > 1);
  // Si la búsqueda deja afuera el producto abierto, se vuelve a la grilla y no se reabre al borrar la búsqueda
  if (claveAbierta && !abierta) setClaveAbierta(null);
  const enVenta = (id: string) => lineas.find((l) => l.productoId === id)?.cantidad ?? 0;

  const enLaVenta = abierta ? abierta.miembros.reduce((n, m) => n + enVenta(m.id), 0) : 0;

  const cabecera = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (claveAbierta) cabecera.current?.scrollIntoView({ block: "nearest" });
  }, [claveAbierta]);

  if (!todos.length) return <p className="text-texto-2">{t.sinProductos}</p>;
  if (!tarjetas.length) return <p className="text-texto-2">{t.sinResultados}</p>;

  if (abierta)
    return (
      <div className="flex flex-col gap-3">
        {/* Encabezado pegado arriba: se nota en qué producto se está y cuántas unidades van de él */}
        <div ref={cabecera} className="sticky top-0 z-10 -mx-1 flex items-center justify-between gap-3 bg-background px-1 py-1">
          {/* Botón redondo con la flecha: tocarlo vuelve a la grilla general */}
          <div className="flex min-h-11 min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setClaveAbierta(null)}
              aria-label={t.volverAProductos}
              title={t.volverAProductos}
              className="flex size-9 shrink-0 items-center justify-center rounded-full border border-linea bg-superficie text-foreground shadow-xs transition-all hover:-translate-x-0.5 hover:bg-gris-50 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 active:scale-95 motion-reduce:transition-none"
            >
              <Undo2 aria-hidden="true" className="size-4" strokeWidth={2.25} />
            </button>
            <h2 className="truncate text-base font-semibold">{abierta.nombre}</h2>
          </div>
          {enLaVenta > 0 && <span className={`${chip} shrink-0 bg-accent text-accent-foreground`}>{t.deEsteProducto(enLaVenta)}</span>}
        </div>
        <Grilla>
          {abierta.miembros.map((m) => (
            <Tarjeta
              key={m.id}
              nombre={m.variante ?? nombreCompleto(m)}
              etiqueta={nombreCompleto(m)}
              sobreLaFoto={m.variante ?? undefined}
              foto={m.fotoPropia ?? m.foto}
              precio={formatearDolares(m.precio)}
              precioAnterior={m.precioAnterior}
              descuento={porcentajeDeRebaja(m)}
              promocion={m.promocion}
              disponibles={m.disponibles}
              umbral={umbral}
              cantidad={enVenta(m.id)}
              tocar={() => agregar(m)}
            />
          ))}
        </Grilla>
      </div>
    );

  return (
    <Grilla>
      {tarjetas.map((g) => {
        const varias = g.miembros.length > 1;
        return (
          <Tarjeta
            key={g.clave}
            nombre={g.nombre}
            foto={g.foto}
            precio={
              g.precioMin === g.precioMax
                ? formatearDolares(g.precioMin)
                : t.desde(formatearDolares(g.precioMin))
            }
            precioAnterior={g.precioAnterior}
            descuento={g.descuento}
            promocion={g.promocion}
            disponibles={g.disponibles}
            umbral={umbral}
            cantidad={g.miembros.reduce((s, m) => s + enVenta(m.id), 0)}
            opciones={varias ? g.miembros.length : undefined}
            tocar={() => (varias ? setClaveAbierta(g.clave) : agregar(g.miembros[0]))}
          />
        );
      })}
    </Grilla>
  );
}

function Grilla({ children }: { children: ReactNode }) {
  return <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 2xl:grid-cols-4">{children}</ul>;
}

function Tarjeta({
  nombre,
  etiqueta,
  sobreLaFoto,
  foto,
  precio,
  precioAnterior,
  descuento,
  promocion,
  disponibles,
  umbral,
  cantidad,
  opciones,
  tocar,
}: {
  nombre: string;
  /** Para lectores de pantalla, si el nombre visible no alcanza */
  etiqueta?: string;
  /** La variante, grande sobre la foto: cuando todas comparten imagen es lo único que las distingue */
  sobreLaFoto?: string;
  foto: string | undefined;
  precio: string;
  precioAnterior: number | null;
  /** Porcentaje de rebaja de la oferta; 0 si no está en oferta */
  descuento: number;
  promocion: PromocionMostrador | null;
  disponibles: number;
  umbral: number;
  /** Unidades que ya están en la venta */
  cantidad: number;
  /** Cuántas variantes tiene, si al tocarla se entra a elegir */
  opciones?: number;
  tocar: () => void;
}) {
  const pocas = disponibles <= umbral;
  // La foto que no cargó (p. ej. se borró del almacenamiento): se muestra como "sin foto"
  const [fotoRota, setFotoRota] = useState<string>();
  return (
    <li className="min-w-0">
      <button
        type="button"
        onClick={tocar}
        aria-label={etiqueta}
        aria-pressed={cantidad > 0}
        className={`relative flex h-full w-full flex-col gap-2.5 rounded-[24px] bg-card shadow-[0_1px_2px_rgb(14_31_43/0.05),0_4px_16px_rgb(14_31_43/0.04)] dark:border dark:border-border p-2.5 text-left transition-shadow ${cantidad > 0 ? "ring-2 ring-primary" : ""} hover:shadow-md active:shadow-xs`}
      >
        <div className={`relative aspect-[5/4] w-full overflow-hidden rounded-2xl ${fondoDe(nombre)}`}>
          {foto && foto !== fotoRota ? (
            <Image
              src={urlFoto(foto)}
              onError={() => setFotoRota(foto)}
              alt=""
              fill
              sizes="(min-width: 1280px) 15vw, (min-width: 640px) 25vw, 45vw"
              className="object-cover"
            />
          ) : (
            <div className="grid size-full place-items-center text-teal-oscuro/50">
              <Icon nombre="productos" className="size-8" />
            </div>
          )}
          {(descuento > 0 || promocion) && (
            <span className="absolute left-2 top-2 flex flex-col items-start gap-1">
              {descuento > 0 && <span className={`${chip} bg-lima-9 text-lima-12`}>{t.oferta(descuento)}</span>}
              {promocion && <span className={`${chip} bg-violeta-9 text-white`}>{promocion.etiqueta}</span>}
            </span>
          )}
          {cantidad > 0 && (
            <span className="absolute right-2 top-2 grid h-6 min-w-6 place-items-center rounded-full bg-primary px-1.5 text-xs font-semibold tabular-nums text-primary-foreground">
              {cantidad}
            </span>
          )}
          {sobreLaFoto && (
            <span aria-hidden className="absolute inset-x-2 bottom-2 truncate rounded-full bg-card/95 px-3 py-1.5 text-center text-sm font-bold text-foreground">
              {sobreLaFoto}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col items-start gap-0.5 px-1">
          {!sobreLaFoto && <p className="line-clamp-2 text-sm font-semibold">{nombre}</p>}
          {promocion?.detalle && <p className="line-clamp-2 text-xs font-medium text-primary dark:text-violeta-5">{promocion.detalle}</p>}
          <p className="text-xs text-texto-2">
            {opciones !== undefined ? `${t.opciones(opciones)} · ` : ""}
            {pocas ? <span className="font-medium text-chip-texto-rojo">{t.quedan(disponibles)}</span> : t.quedan(disponibles)}
          </p>
        </div>
        <div className="flex items-center justify-between px-1 pb-0.5">
          <p className="flex flex-wrap items-baseline gap-x-1.5 tabular-nums">
            <span className="text-base font-bold">{precio}</span>
            {descuento > 0 && precioAnterior !== null && (
              <span className="text-xs text-texto-2 line-through">
                <span className="sr-only">{t.antes} </span>
                {formatearDolares(precioAnterior)}
              </span>
            )}
          </p>
          <span aria-hidden className="grid size-8 place-items-center rounded-full border border-linea bg-superficie">
            <Icon nombre={opciones !== undefined ? "adelante" : "mas"} className="size-4" />
          </span>
        </div>
      </button>
    </li>
  );
}
