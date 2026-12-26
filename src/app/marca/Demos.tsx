"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { CampoBusqueda } from "@/components/ui/CampoBusqueda";
import { CampoDescuento } from "@/components/ui/CampoDescuento";
import { CampoTelefono } from "@/components/ui/CampoTelefono";
import { useConfirmar } from "@/components/ui/Confirmar";
import { EstrellasInput } from "@/components/ui/EstrellasInput";
import { Field } from "@/components/ui/Field";
import { Interruptor } from "@/components/ui/Interruptor";
import { ListaDesplegable } from "@/components/ui/ListaDesplegable";
import { MenuAcciones } from "@/components/ui/MenuAcciones";
import { OpcionCheck } from "@/components/ui/OpcionCheck";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { Select } from "@/components/ui/Select";
import { Sugerido } from "@/components/ui/Sugerido";
import { Textarea } from "@/components/ui/Textarea";
import { Tira } from "@/components/ui/Tira";
import { useToast } from "@/components/ui/Toast";
import { Ventana } from "@/components/ui/Ventana";

const CIUDADES = [
  { valor: "sansalvador", etiqueta: "San Salvador", detalle: "$2.00" },
  { valor: "santaana", etiqueta: "Santa Ana", detalle: "$3.50" },
  { valor: "sanmiguel", etiqueta: "San Miguel", detalle: "$3.50" },
];

/** Campos de texto y lo que se escribe. */
export function DemoCampos() {
  const [telefono, setTelefono] = useState("");
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <Field etiqueta="Nombre del producto" placeholder="Aretes dorados" />
      <Field etiqueta="Con error" defaultValue="abc" error="Escribe un número válido." />
      <Field
        etiqueta="Con sugerencia"
        defaultValue="Blusa de lino"
        sugerido
      />
      <CampoTelefono etiqueta="WhatsApp" value={telefono} onChange={setTelefono} ayuda="Solo los 8 números." />
      <div className="md:col-span-2">
        <label className="mb-1.5 block text-sm font-medium text-teal-oscuro" htmlFor="demo-desc">
          Descripción
        </label>
        <Textarea id="demo-desc" rows={3} placeholder="Cuenta de qué está hecho, la talla, el color…" />
      </div>
      <CampoBusqueda placeholder="Buscar productos" aria-label="Buscar" />
      <div className="flex items-center gap-2 text-sm text-texto-2">
        Etiqueta de “sugerido”: <Sugerido />
      </div>
    </div>
  );
}

/** Elegir entre opciones. */
export function DemoOpciones() {
  const [descuento, setDescuento] = useState({ activo: true, tipo: "porcentaje" as "monto" | "porcentaje", texto: "10" });
  const [on, setOn] = useState(true);
  return (
    <div className="space-y-8">
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="mb-2 text-sm text-texto-2">Lista desplegable (variante campo)</p>
          <ListaDesplegable placeholder="Elige la ciudad" opciones={CIUDADES} variante="campo" />
        </div>
        <div>
          <p className="mb-2 text-sm text-texto-2">Select nativo</p>
          <Select defaultValue="a">
            <option value="a">Disponible</option>
            <option value="b">Apartado</option>
          </Select>
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="space-y-3">
          <p className="text-sm text-texto-2">Casillas</p>
          <OpcionCheck titulo="Envío a domicilio" icono="camion" name="demo-envio" defaultChecked />
          <OpcionCheck titulo="Retiro en persona" icono="tienda" name="demo-retiro" />
        </div>
        <div className="space-y-3">
          <p className="text-sm text-texto-2">Opciones en píldora</p>
          <div className="flex flex-wrap gap-2">
            <OpcionRadio name="demo-pago" titulo="Efectivo" icono="efectivo" defaultChecked />
            <OpcionRadio name="demo-pago" titulo="Transferencia" icono="banco" />
            <OpcionRadio name="demo-pago" titulo="Tarjeta" icono="tarjeta" />
          </div>
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-texto-2">Opciones en tarjeta</p>
        <div className="grid gap-3 md:grid-cols-2">
          <OpcionRadio forma="tarjeta" name="demo-plan" titulo="Pago al recibir" ayuda="Cobras cuando entregas." icono="efectivo" defaultChecked />
          <OpcionRadio forma="tarjeta" name="demo-plan" titulo="Pago por adelantado" ayuda="El cliente paga antes." icono="billetera" />
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2">
        <Interruptor titulo="Mostrar en mi tienda" ayuda="Tus clientes lo ven en el enlace." activo={on} onCambio={setOn} />
        <div>
          <p className="mb-2 text-sm text-texto-2">Descuento</p>
          <CampoDescuento
            activo={descuento.activo}
            tipo={descuento.tipo}
            texto={descuento.texto}
            invalido={false}
            activar={() => setDescuento((d) => ({ ...d, activo: true }))}
            quitar={() => setDescuento((d) => ({ ...d, activo: false }))}
            cambiarTipo={(tipo) => setDescuento((d) => ({ ...d, tipo }))}
            cambiarTexto={(texto) => setDescuento((d) => ({ ...d, texto }))}
          />
        </div>
      </div>
      <div>
        <p className="mb-2 text-sm text-texto-2">Estrellas</p>
        <EstrellasInput etiqueta="Tu calificación" valorInicial={4} />
      </div>
    </div>
  );
}

/** Lo que aparece sobre la pantalla: avisos, confirmaciones y ventanas. */
export function DemoFeedback() {
  const toast = useToast();
  const confirmar = useConfirmar();
  const ventana = useRef<HTMLDialogElement>(null);
  return (
    <div className="flex flex-wrap gap-3">
      <Button variante="secundario" onClick={() => toast.avisar("Guardamos los cambios.", { tipo: "exito" })}>
        Aviso de éxito
      </Button>
      <Button variante="secundario" onClick={() => toast.avisar("No pudimos guardar. Prueba de nuevo.", { tipo: "error" })}>
        Aviso de error
      </Button>
      <Button variante="secundario" onClick={() => toast.avisar("Tu enlace se copió.", { tipo: "info" })}>
        Aviso informativo
      </Button>
      <Button variante="suave" onClick={() => void confirmar({ titulo: "¿Borrar este producto?", texto: "No se puede deshacer.", confirmar: "Borrar", peligro: true })}>
        Confirmar
      </Button>
      <Button variante="suave" onClick={() => ventana.current?.showModal()}>
        Abrir ventana
      </Button>
      <Ventana ref={ventana} titulo="Nuevo cliente" ayuda="Lo guardamos para tus próximas ventas.">
        <div className="space-y-4">
          <Field etiqueta="Nombre" />
          <Button onClick={() => ventana.current?.close()}>Guardar</Button>
        </div>
      </Ventana>
    </div>
  );
}

/** Moverse y abrir menús. */
export function DemoNavegacion() {
  const toast = useToast();
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <MenuAcciones
          etiqueta="Más acciones"
          acciones={[
            { etiqueta: "Editar", icono: "editar", alElegir: () => toast.avisar("Editar") },
            { etiqueta: "Copiar enlace", icono: "copiar", alElegir: () => toast.avisar("Enlace copiado", { tipo: "exito" }) },
            { etiqueta: "Borrar", icono: "borrar", alElegir: () => toast.avisar("Borrar", { tipo: "error" }) },
          ]}
        />
        <span className="text-sm text-texto-2">Menú de acciones</span>
      </div>
      <div>
        <p className="mb-2 text-sm text-texto-2">Tira (se desliza de lado)</p>
        <Tira etiqueta="Fotos de ejemplo">
          {Array.from({ length: 8 }, (_, i) => (
            <div key={i} className="flex size-24 items-center justify-center rounded-tarjeta border border-linea bg-gris-50 text-sm text-texto-2">
              {i + 1}
            </div>
          ))}
        </Tira>
      </div>
    </div>
  );
}
