"use client";

import { useActionState, useState } from "react";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Icon } from "@/components/ui/Icon";
import { MensajeError } from "@/components/ui/MensajeError";
import { dolaresTexto } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { cantidadParaMostrar, type Cuenta, type Tarjeta } from "@/domain";
import { agregarMaterial, anotarCompraDeMateriales, eliminarMaterial, guardarMaterial, type EstadoMaterial } from "../actions/materiales";
import type { Material } from "../repositorioMateriales";
import { Campo, CampoDinero, estiloCampo } from "./campos";
import { LugarDeCompra } from "./LugarDeCompra";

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
const FILA = "grid grid-cols-1 items-end gap-3 sm:grid-cols-[minmax(0,1fr)_10rem_8rem] lg:grid-cols-[minmax(0,1fr)_13rem_9rem_auto]";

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

/** «Compré materiales»: sube lo que hay de cada uno; si se paga, el dinero sale de la cuenta pero la ganancia solo baja al hacer y vender */
function CompraDeMateriales({ materiales, cuentas, tarjetas }: { materiales: readonly Material[]; cuentas: readonly Cuenta[]; tarjetas: readonly Tarjeta[] }) {
  const [estado, accion, pendiente] = useActionState<EstadoMaterial, FormData>(anotarCompraDeMateriales, {});
  const [lineas, setLineas] = useState([{ nombre: "", cantidad: "" }]);
  const [monto, setMonto] = useState("");
  const c = t.compra;
  const cambiar = (i: number, cambio: Partial<(typeof lineas)[number]>) => setLineas((l) => l.map((x, j) => (j === i ? { ...x, ...cambio } : x)));
  // Al terminar bien, el formulario vuelve a empezar (cada respuesta del servidor es un objeto nuevo)
  const [respuesta, setRespuesta] = useState(estado);
  if (estado !== respuesta) {
    setRespuesta(estado);
    if (estado.listo) {
      setLineas([{ nombre: "", cantidad: "" }]);
      setMonto("");
    }
  }
  return (
    <Card>
      <form action={accion} className="flex flex-col gap-4">
        <EncabezadoTarjeta icono="mas" color="verde" titulo={c.titulo} />
        <p className="text-sm text-texto-2">{c.ayuda}</p>
        <input type="hidden" name="lineas" value={JSON.stringify(lineas)} />
        <datalist id="materiales-de-compra">
          {materiales.map((m) => (
            <option key={m.id} value={m.nombre} />
          ))}
        </datalist>
        <div className="flex flex-col gap-2">
          {lineas.map((l, i) => (
            <div key={i} className="grid grid-cols-[minmax(0,1fr)_7rem_2.5rem] items-center gap-2 sm:grid-cols-[minmax(0,1fr)_10rem_2.5rem]">
              <input aria-label={c.material} list="materiales-de-compra" autoComplete="off" placeholder={c.material} value={l.nombre} onChange={(ev) => cambiar(i, { nombre: ev.target.value })} className={estiloCampo} />
              <input aria-label={c.cantidad} autoComplete="off" inputMode="decimal" placeholder={c.cantidad} value={l.cantidad} onChange={(ev) => cambiar(i, { cantidad: ev.target.value })} className={estiloCampo} />
              <button
                type="button"
                aria-label={c.quitar(i + 1)}
                onClick={() => setLineas((x) => (x.length > 1 ? x.filter((_, j) => j !== i) : [{ nombre: "", cantidad: "" }]))}
                className="flex size-9 items-center justify-center rounded-full text-texto-2 transition-colors hover:bg-gris-100 dark:hover:bg-noche-4"
              >
                <Icon nombre="x" className="size-4" />
              </button>
            </div>
          ))}
          <BotonKora type="button" variante="secundario" className="self-start" onClick={() => setLineas((x) => [...x, { nombre: "", cantidad: "" }])}>
            <Icon nombre="mas" className="size-4" />
            {c.otro}
          </BotonKora>
        </div>
        <div className="sm:max-w-60">
          <CampoDinero etiqueta={c.monto} name="monto" value={monto} onChange={(ev) => setMonto(ev.target.value)} />
        </div>
        {monto.trim() && <LugarDeCompra cuentas={cuentas} tarjetas={tarjetas} />}
        <BotonKora type="submit" disabled={pendiente} className="self-start max-sm:w-full">
          <Icon nombre="check" className="size-4" />
          {c.boton}
        </BotonKora>
        <Aviso estado={estado} />
      </form>
    </Card>
  );
}

function FilaMaterial({ material, existencia }: { material: Material; existencia?: number }) {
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
          {existencia !== undefined && (
            <p className={`text-sm font-medium ${existencia <= 0 ? "text-error" : ""}`}>
              {existencia <= 0 ? t.existencias.seAcabo : t.existencias.tienes(String(cantidadParaMostrar(existencia)), material.unidad)}
            </p>
          )}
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
export function MaterialesLista({ materiales, existencias = {}, cuentas = [], tarjetas = [] }: { materiales: readonly Material[]; /** Cuánto queda de cada material cuyas compras se anotaron, por id */ existencias?: Record<string, number>; cuentas?: readonly Cuenta[]; tarjetas?: readonly Tarjeta[] }) {
  return (
    <div className="flex w-full max-w-6xl flex-col gap-4">
      <datalist id="unidades-comunes">
        {UNIDADES_COMUNES.map((u) => (
          <option key={u} value={u} />
        ))}
      </datalist>
      <p className="max-w-2xl text-sm text-texto-2">{t.descripcion}</p>
      <NuevoMaterial />
      <CompraDeMateriales materiales={materiales} cuentas={cuentas} tarjetas={tarjetas} />
      {materiales.length === 0 ? (
        <p className="text-sm text-texto-2">{t.vacio}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {materiales.map((m) => (
            <FilaMaterial key={`${m.id}-${m.precio}-${m.unidad}-${m.nombre}`} material={m} existencia={existencias[m.id]} />
          ))}
        </ul>
      )}
    </div>
  );
}
