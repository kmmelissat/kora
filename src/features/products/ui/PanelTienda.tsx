"use client";

import { useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Interruptor } from "@/components/ui/Interruptor";
import { Icon } from "@/components/ui/Icon";
import { useToast } from "@/components/ui/Toast";
import { Textarea } from "@/components/ui/Textarea";
import { Card } from "@/components/ui/Card";
import { urlFoto } from "@/lib/fotos";
import { textos } from "@/lib/textos";
import { MAX_SEO_DESCRIPCION, MAX_SEO_TITULO } from "../fichaTienda";
import { Campo } from "./campos";
import { SeccionFicha } from "./SeccionFicha";

const t = textos.productos.form;

/** Lo que el formulario sabe de la tienda del negocio para armar el enlace y las vistas previas. */
export type DatosTienda = {
  /** El de la vitrina pública: /c/<slug>. Vacío si todavía no tiene */
  slug: string;
  nombre: string;
  /** Si la tienda en línea está encendida: sin ella no hay enlace que compartir */
  activa: boolean;
  /** El código del producto, al editar. Al crear todavía no existe */
  codigo?: number;
};

/** Cómo aparece en Google: la vista previa y, abajo, el título y la descripción propios (los de siempre si se dejan vacíos). */
export function TarjetaGoogle({
  tienda,
  nombre,
  descripcionDeSiempre,
  titulo,
  descripcion,
  onTitulo,
  onDescripcion,
  abrir,
  kori,
}: {
  tienda: DatosTienda;
  nombre: string;
  /** La que se usaría sin texto propio: la descripción del producto o la que arma la tienda */
  descripcionDeSiempre: string;
  titulo: string;
  descripcion: string;
  onTitulo: (v: string) => void;
  onDescripcion: (v: string) => void;
  /** Se abre sola cuando Kori propuso algo aquí */
  abrir?: boolean;
  /** Lo propuso Kori: se marca con su etiqueta */
  kori?: boolean;
}) {
  const l = t.google;
  const [editando, setEditando] = useState(false);
  const tituloDeSiempre = `${nombre.trim() || l.sinNombre} · ${tienda.nombre}`;
  const verTitulo = titulo.trim() || tituloDeSiempre;
  const verDescripcion = descripcion.trim() || descripcionDeSiempre;
  const camino = tienda.slug ? `${tienda.slug} › ${tienda.codigo ?? "…"}` : tienda.nombre;

  return (
    <SeccionFicha titulo={l.titulo} ayuda={l.ayuda} derecha={<span className="text-xs text-texto-2">{l.opcional}</span>} resumen={l.resumen} abrir={abrir} kori={kori}>
      {/* Lo que viaja al guardar: vacío = el texto de siempre */}
      <input type="hidden" name="seo_titulo" value={titulo} />
      <input type="hidden" name="seo_descripcion" value={descripcion} />

      <div className="flex flex-col gap-0.5 rounded-xl bg-superficie-2 p-3" aria-label={l.titulo}>
        <p className="truncate text-xs text-texto-2">{camino}</p>
        <p className="line-clamp-2 text-base leading-snug text-primary">{verTitulo}</p>
        <p className="line-clamp-3 text-sm text-texto-2">{verDescripcion}</p>
      </div>

      {editando ? (
        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <Campo etiqueta={l.tituloCampo} value={titulo} maxLength={MAX_SEO_TITULO} placeholder={tituloDeSiempre} onChange={(ev) => onTitulo(ev.target.value)} />
            <span className="text-xs text-texto-2">{l.contador(titulo.length, MAX_SEO_TITULO)}</span>
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium" htmlFor="seo-descripcion">
              {l.descripcionCampo}
            </label>
            <Textarea id="seo-descripcion" rows={3} value={descripcion} maxLength={MAX_SEO_DESCRIPCION} placeholder={descripcionDeSiempre} onChange={(ev) => onDescripcion(ev.target.value)} className="w-full" />
            <span className="text-xs text-texto-2">{l.contador(descripcion.length, MAX_SEO_DESCRIPCION)}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <BotonKora type="button" onClick={() => setEditando(false)}>
              {l.cerrar}
            </BotonKora>
            {(titulo || descripcion) && (
              <BotonKora
                type="button"
                variante="secundario"
                onClick={() => {
                  onTitulo("");
                  onDescripcion("");
                }}
              >
                {l.deSiempre}
              </BotonKora>
            )}
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => setEditando(true)} className="self-start text-sm font-semibold text-primary hover:underline">
          {l.editar}
        </button>
      )}
    </SeccionFicha>
  );
}

/**
 * Así se verá: la tarjeta como la ve quien compra, con lo que se lleva escrito, y debajo la decisión que le toca:
 * mostrarla o no en la tienda. Cuando el producto ya existe, también el enlace para compartirlo.
 */
export function TarjetaAsiSeVera({
  tienda,
  foto,
  categoria,
  nombre,
  precio,
  oculto,
  visible,
  onVisible,
  conVariantes,
}: {
  tienda: DatosTienda;
  foto: string | null;
  categoria: string;
  nombre: string;
  /** Ya con formato, o null si todavía no hay precio; con variantes, el texto «Varias opciones» */
  precio: string | null;
  oculto: boolean;
  visible: boolean;
  onVisible: (v: boolean) => void;
  conVariantes: boolean;
}) {
  const l = t.asi;
  const d = t.tienda;
  const { avisar } = useToast();
  const hayEnlace = Boolean(tienda.slug) && tienda.activa;
  const ruta = tienda.codigo ? `/c/${tienda.slug}/${tienda.codigo}` : null;

  async function copiar() {
    if (!ruta) return;
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${ruta}`);
      avisar(d.copiado, { tipo: "exito" });
    } catch {
      avisar(textos.productos.lista.noSeCopio, { tipo: "error" });
    }
  }

  return (
    <Card className="flex min-w-0 flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold leading-tight">{l.titulo}</h2>
        {hayEnlace && (
          <a href={`/c/${tienda.slug}`} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
            {l.verTienda}
          </a>
        )}
      </div>
      <div className={`overflow-hidden rounded-xl border border-linea bg-superficie ${oculto ? "opacity-60" : ""}`}>
        <div className="relative flex aspect-square items-center justify-center bg-superficie-2 text-sm text-texto-2">
          {foto ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={urlFoto(foto)} alt="" className="size-full object-cover" />
          ) : (
            l.sinFoto
          )}
          {oculto && <span className="absolute left-2 top-2 rounded-full bg-estado-neutro-fondo px-2.5 py-0.5 text-xs font-medium text-estado-neutro-texto">{l.oculto}</span>}
        </div>
        <div className="flex flex-col gap-0.5 p-3">
          {categoria && <span className="truncate text-xs text-texto-2">{categoria}</span>}
          <span className="truncate text-sm font-semibold">{nombre.trim() || t.google.sinNombre}</span>
          <span className="text-base font-bold tabular-nums">{precio ?? l.sinPrecio}</span>
        </div>
      </div>

      {/* El valor viaja siempre (1 o 0): sin el campo, el producto se muestra */}
      <input type="hidden" name="visible_en_tienda" value={visible ? "1" : "0"} />
      <div className="flex flex-col gap-3 border-t border-linea pt-4">
        <Interruptor titulo={d.mostrar} ayuda={visible ? d.mostrarAyuda : d.ocultoAyuda} activo={visible} onCambio={onVisible} />
        {conVariantes && <p className="text-sm text-texto-2">{d.variantes}</p>}
        {!hayEnlace && <p className="text-sm text-texto-2">{d.sinTienda}</p>}
        {ruta && hayEnlace && (
          <div className="flex flex-wrap items-center gap-3">
            <BotonKora type="button" variante="secundario" onClick={copiar}>
              <Icon nombre="copiar" className="size-4" />
              {d.copiarEnlace}
            </BotonKora>
            {visible && (
              <a href={ruta} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-primary hover:underline">
                {d.verEnTienda}
              </a>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}
