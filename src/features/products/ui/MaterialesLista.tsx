"use client";

import { useActionState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Icon } from "@/components/ui/Icon";
import { MensajeError } from "@/components/ui/MensajeError";
import { dolaresTexto } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { agregarMaterial, eliminarMaterial, guardarMaterial, type EstadoMaterial } from "../actions/materiales";
import type { Material } from "../repositorioMateriales";
import { Campo, CampoDinero } from "./campos";

const t = textos.productos.materiales;

/** Unidades que se suelen usar: se sugieren mientras se escribe, pero cada quien puede poner la suya. */
export const UNIDADES_COMUNES = ["kg", "libra", "litro", "galón", "bolsa", "caja", "unidad", "metro", "docena"];

function Aviso({ estado }: { estado: EstadoMaterial }) {
  return (
    <>
      <MensajeError>{estado.error}</MensajeError>
      {estado.listo && (
        <p role="status" className="text-sm font-medium text-teal">
          {estado.listo}
        </p>
      )}
    </>
  );
}

/** Material, unidad, precio y acciones en una línea (en pantalla angosta se apilan) */
const FILA = "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_9rem_8rem] lg:grid-cols-[minmax(0,1fr)_10rem_9rem_auto]";

function NuevoMaterial() {
  const [estado, accion, pendiente] = useActionState<EstadoMaterial, FormData>(agregarMaterial, {});
  return (
    <Card>
      <form action={accion} className="flex flex-col gap-4">
        <EncabezadoTarjeta icono="mas" color="amarillo" titulo={t.nuevo} />
        <div className={FILA}>
          <Campo etiqueta={t.nombre} name="nombre" requerido maxLength={80} placeholder={t.nombrePlaceholder} autoComplete="off" key={estado.listo ? "listo" : "nuevo"} />
          <Campo etiqueta={t.unidad} name="unidad" requerido maxLength={20} list="unidades-comunes" placeholder={t.unidadPlaceholder} autoComplete="off" key={estado.listo ? "listo-u" : "nuevo-u"} />
          <CampoDinero etiqueta={t.precio} name="precio" requerido key={estado.listo ? "listo-p" : "nuevo-p"} />
          <BotonKora type="submit" disabled={pendiente} className="max-sm:w-full sm:col-span-3 lg:col-span-1">
            <Icon nombre="mas" className="size-4" />
            {t.agregar}
          </BotonKora>
        </div>
        <Aviso estado={estado} />
      </form>
    </Card>
  );
}

function FilaMaterial({ material }: { material: Material }) {
  const [estado, accion, pendiente] = useActionState<EstadoMaterial, FormData>(guardarMaterial.bind(null, material.id), {});
  return (
    <li>
      <Card nivel="plano" className="p-3 md:p-4">
        <form action={accion} className="flex flex-col gap-2">
          <div className={FILA}>
            <Campo etiqueta={t.nombre} name="nombre" requerido maxLength={80} defaultValue={material.nombre} autoComplete="off" />
            <Campo etiqueta={t.unidad} name="unidad" requerido maxLength={20} list="unidades-comunes" defaultValue={material.unidad} autoComplete="off" />
            <CampoDinero etiqueta={t.precio} name="precio" requerido defaultValue={dolaresTexto(material.precio)} />
            <div className="flex flex-wrap items-center gap-2 sm:col-span-3 lg:col-span-1">
              <BotonKora type="submit" disabled={pendiente}>
                <Icon nombre="check" className="size-4" />
                {pendiente ? t.guardando : t.guardar}
              </BotonKora>
              {material.usos === 0 && (
                <BotonKora type="submit" variante="secundario" formAction={eliminarMaterial.bind(null, material.id)} formNoValidate>
                  <Icon nombre="x" className="size-4" />
                  {t.borrar}
                </BotonKora>
              )}
            </div>
          </div>
          <p className="text-sm text-texto-2">
            {t.usos(material.usos)}
            {material.usos > 0 && ` · ${t.sinBorrar}`}
          </p>
          <Aviso estado={estado} />
        </form>
      </Card>
    </li>
  );
}

/** Mis materiales: agregar uno y ver o cambiar los que ya hay. Cambiar un precio actualiza los productos que lo usan. */
export function MaterialesLista({ materiales }: { materiales: readonly Material[] }) {
  return (
    <div className="flex w-full max-w-6xl flex-col gap-4">
      <datalist id="unidades-comunes">
        {UNIDADES_COMUNES.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
      <p className="max-w-2xl text-sm text-texto-2">{t.descripcion}</p>
      <NuevoMaterial />
      {materiales.length === 0 ? (
        <p className="text-sm text-texto-2">{t.vacio}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {materiales.map((m) => (
            <FilaMaterial key={`${m.id}-${m.precio}-${m.unidad}-${m.nombre}`} material={m} />
          ))}
        </ul>
      )}
    </div>
  );
}
