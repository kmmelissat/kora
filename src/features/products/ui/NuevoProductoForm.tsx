"use client";

import { useAvisarErrores } from "@/components/ui/Toast";
import { useActionState, useCallback, useId, useRef, useState } from "react";
import {
  type Actividad,
  type Cuenta,
  type Tarjeta,
  leerDolares,
} from "@/domain/index";
import { MensajeError } from "@/components/ui/MensajeError";
import { dolaresTexto } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { nuevoProducto, type EstadoNuevo } from "../actions/nuevo";
import { CartelKori } from "./CartelKori";
import { BloqueForm } from "./BloqueForm";
import { useFichaKori } from "./useFichaKori";
import { DetallesProducto } from "./DetallesProducto";
import {
  atajosDeFormulario,
  Campo,
  CampoDinero,
  Cantidad,
  Etiqueta,
  estiloCampo,
  MARCA_KORI,
  TRABAJANDO_KORI,
} from "./campos";
import { CostoDeLaFicha } from "./CostoDeLaFicha";
import { LugarDeCompra } from "./LugarDeCompra";
import { SelectorCategoria } from "./SelectorCategoria";
import { EditorVariantes } from "./EditorVariantes";
import { ExtrasPorOpcion, type ExtrasEscritos } from "./ExtrasPorOpcion";
import { combinaciones, estadoDesdeVariantes, estadoVacio, filaDe, type DatosFila, type EstadoEditor } from "../editorVariantes";
import { ZonaFotos } from "./ZonaFotos";
import { BotonKora, EnlaceKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { Textarea } from "@/components/ui/Textarea";
import { Icon } from "@/components/ui/Icon";
import type { Receta } from "../receta";
import type { Material } from "../repositorioMateriales";

const t = textos.productos.form;
const l = t.kori;

const campoCosto = ["compra", "envio", "importacion", "mano_obra", "otro"] as const;
/** Los costos que se piden además del principal: quien produce suma su mano de obra y no importa; quien revende, al revés. */
const COSTOS_EXTRA: Record<Actividad, readonly (typeof campoCosto)[number][]> = {
  compro_vendo: ["envio", "importacion", "otro"],
  produzco: ["mano_obra", "envio", "otro"],
  ambos: ["mano_obra", "envio", "importacion", "otro"],
};

type Modo =
  | { tipo: "crear" }
  | {
      tipo: "editar";
      codigo: number;
      /** Un producto que es una variante: su nombre es el base y tiene su propia etiqueta */
      conVariante: boolean;
      fotos: string[];
      /** El id del producto: si es suelto y se pasa a "con variantes", queda como la primera combinación */
      id: string;
      /** Con variantes: cada una con sus datos, y los nombres de las opciones del cruce. null si es un producto suelto */
      variantes: { filas: (DatosFila & { etiqueta: string })[]; nombres: string[] } | null;
      accion: (anterior: EstadoNuevo, datos: FormData) => Promise<EstadoNuevo>;
    };

/** El formulario de producto: es el mismo para crear y para editar, así que no hay dos pantallas distintas. */
export function NuevoProductoForm({
  negocioId,
  inicial,
  sugerencias,
  modo = { tipo: "crear" },
  actividad = "compro_vendo",
  materiales = [],
  receta = null,
  cuentas = [],
  tarjetas = [],
  costoInicial,
}: {
  negocioId: string;
  /** Las cuentas del negocio, para elegir de cuál salió el dinero de la compra */
  /** (solo al crear; al editar no hay compra) */
  cuentas?: readonly Cuenta[];
  /** Las tarjetas del negocio: también se puede pagar la compra con una */
  tarjetas?: readonly Tarjeta[];
  /** Cómo arranca la ventana de costo: quien viene de «Algo que preparo yo» empieza contando una tanda */
  costoInicial?: "tanda";
  /** Valores con los que arranca el formulario: repetir un producto, o el producto que se edita */
  inicial?: Record<string, string>;
  /** Marcas que ya usó, para completar mientras escribe */
  sugerencias: { marcas: string[] };
  modo?: Modo;
  /** Qué hace el negocio: cambia cómo se llaman y cuáles son los costos */
  actividad?: Actividad;
  /** Los materiales del negocio, para contar el costo de lo que produce */
  materiales?: readonly Material[];
  /** La receta que ya tiene el producto (al editar o repetir) */
  receta?: Receta | null;
}) {
  const editando = modo.tipo === "editar";
  const variantesIniciales = editando ? modo.variantes : null;
  const [estado, accion, pendiente] = useActionState<EstadoNuevo, FormData>(
    editando ? modo.accion : nuevoProducto,
    {},
  );
  useAvisarErrores(estado);
  const e = estado.errores ?? {};
  const v = estado.valores ?? inicial ?? {};
  // Simple o con variantes: dos pestañas. Un producto que ya tiene variantes se queda en la de variantes.
  const [tipo, setTipo] = useState<"simple" | "variantes">(variantesIniciales || v.tipo === "variantes" ? "variantes" : "simple");
  const conVariantes = tipo === "variantes";
  const id = useId();
  const formulario = useRef<HTMLFormElement>(null);

  // Los costos compartidos que ya se escribieron, para no perderlos al pasar a variantes (ahí se piden en su bloque)
  // Si ya hay un costo, tiene sentido preguntar con qué cuenta se pagó
  const [hayCosto, setHayCosto] = useState(false);
  // Si lo prepara, el costo es una receta: ahí todavía no hay variantes
  const [preparo, setPreparo] = useState(receta !== null || costoInicial === "tanda");
  // Con variantes y receta: la receta base y lo que lleva de más cada opción
  const [base, setBase] = useState({ compra: 0, rinde: 1 });
  const [extras, setExtras] = useState<ExtrasEscritos>({});
  const [extrasPrevios, setExtrasPrevios] = useState<Record<string, string>>({});
  const [precio, setPrecio] = useState(v.precio ?? "");
  const [rutas, setRutas] = useState<string[]>(editando ? modo.fotos : []);
  const [cantidad, setCantidad] = useState(v.cantidad ?? "1");
  // Las variantes: al editar, armadas desde las que existen; al crear, vacías con la base del precio y la cantidad
  const [editor, setEditor] = useState<EstadoEditor>(() =>
    variantesIniciales
      ? estadoDesdeVariantes(variantesIniciales.filas, variantesIniciales.nombres, { precio: "", cantidad: "1", compra: "" })
      : estadoVacio({ precio: v.precio ?? "", cantidad: v.cantidad ?? "1", compra: v.compra ?? "" }),
  );
  // Al pasar a variantes, lo que ya escribiste (precio, cantidad y costo) se reparte: cada combinación arranca con eso y lo cambias donde difiera
  const pasarAVariantes = () => {
    const datos = new FormData(formulario.current ?? undefined);
    const compra = datos.get("compra");
    setExtrasPrevios(Object.fromEntries(campoCosto.filter((k) => k !== "compra").map((k) => [k, String(datos.get(k) ?? "")])));
    setEditor((ed) => ({
      ...ed,
      base: {
        precio: precio.trim() || ed.base.precio,
        cantidad: cantidad.trim() || ed.base.cantidad,
        compra: typeof compra === "string" && compra.trim() ? compra : ed.base.compra,
      },
    }));
    setTipo("variantes");
  };
  const {
    ficha: { nombre, categoria, marca, descripcion, condicion, detalles },
    setCondicion,
    setDetalles,
    deKori,
    estadoKori,
    extrasKori,
    hayKori,
    brillo,
    cambiarFotos,
    editar,
    deshacerKori,
    estaAbierto,
    alternar,
  } = useFichaKori({
    fotoInicial: editando ? (modo.fotos[0] ?? null) : null,
    v,
    variantesIniciales,
    editor,
    setEditor,
    setTipo,
    setRutas,
  });

  // Una foto que se quita de la galería (arriba) también sale de las variantes que la tenían
  function cambiarFotosYVariantes(nuevas: string[]) {
    const quitadas = rutas.filter((r) => !nuevas.includes(r));
    if (quitadas.length)
      setEditor((ed) => ({
        ...ed,
        filas: Object.fromEntries(Object.entries(ed.filas).map(([k, f]) => [k, { ...f, fotos: f.fotos.filter((r) => !quitadas.includes(r)) }])),
      }));
    cambiarFotos(nuevas, rutas);
  }

  // El costo de compra de cada opción sale de la receta: se pone en su fila (solo si cambió, para no pisar de más)
  const ponerCompras = useCallback((compras: Record<string, string>) => {
    setEditor((ed) => {
      const cambiadas = Object.entries(compras).filter(([et, compra]) => filaDe(ed, et).compra !== compra);
      if (!cambiadas.length) return ed;
      return { ...ed, filas: { ...ed.filas, ...Object.fromEntries(cambiadas.map(([et, compra]) => [et, { ...filaDe(ed, et), compra }])) } };
    });
  }, []);
  const setHayCostoDe = useCallback((costo: number | null) => setHayCosto(costo !== null), []);
  const precioCentavos = leerDolares(precio);
  const unidades = Number.isInteger(Number(cantidad)) && Number(cantidad) > 0 ? Number(cantidad) : 1;
  const e2 = textos.productos.editar;
  const b = t.bloques;

  // Un producto que ya trae un costo de otro tipo lo sigue mostrando: si no, al guardar se perdería
  const costosExtra = campoCosto.filter((k) => k !== "compra" && (COSTOS_EXTRA[actividad].includes(k) || v[k]?.trim()));
  const errorCostos = Boolean(e.envio || e.importacion || e.mano_obra || e.otro);

  // A qué variante(s) va cada foto de arriba: una variante sin fotos elegidas usa todas, y una que nadie eligió va en todas
  const variantesDeFotos = conVariantes
    ? (() => {
        const etiquetas = combinaciones(editor);
        if (!etiquetas.length) return undefined;
        const fotosDe = etiquetas.map((c) => filaDe(editor, c).fotos);
        return Object.fromEntries(
          rutas.map((ruta) => {
            const quienes = etiquetas.filter((_, i) => !fotosDe[i].length || fotosDe[i].includes(ruta));
            const lista = quienes.length ? quienes : etiquetas;
            const texto = lista.length === etiquetas.length ? textos.productos.fotos.todasLasVariantes : lista.length === 1 ? lista[0] : textos.productos.fotos.nVariantes(lista.length);
            return [ruta, { texto, titulo: lista.join(", ") }];
          }),
        );
      })()
    : undefined;

  // El costo vive en la columna de la derecha; con variantes, cada opción lleva el suyo
  const propiedadCosto = { valores: v, extras: costosExtra, unidades, precio: precioCentavos, materiales, receta, modoInicial: costoInicial, onUsarPrecio: (centavos: number) => setPrecio(dolaresTexto(centavos)), onCosto: setHayCostoDe, onPreparo: setPreparo, onBase: setBase };
  const guardarTexto = pendiente ? (editando ? e2.guardando : t.guardando) : editando ? e2.guardar : t.guardar;

  return (
    <form
      data-formulario="producto"
      id="form-producto"
      ref={formulario}
      action={accion}
      onKeyDown={atajosDeFormulario}
      className="flex flex-col gap-6"
    >
      <input type="hidden" name="tipo" value={tipo} />
      {/* En pantalla ancha: a la izquierda la ficha (foto, nombre y precio) y a la derecha lo demás; lo opcional son botones «+».
          En la angosta: una sola columna. Guardar va en la barra de abajo. */}
      <div className="grid w-full grid-cols-1 items-start gap-6 lg:grid-cols-[26rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr]">
        {/* La ficha: es el producto como lo verá el cliente, y es donde se escribe lo principal */}
        <div className="flex min-w-0 flex-col gap-4 lg:col-start-1 lg:row-start-1">
          <Card className="flex flex-col gap-4 p-3 md:p-4">
            <section className="flex flex-col gap-4">
              <ZonaFotos negocioId={negocioId} rutas={rutas} onCambio={cambiarFotosYVariantes} conKori variantesDe={variantesDeFotos} dentroDe="p-3 md:p-4" />
              <input type="hidden" name="fotos" value={JSON.stringify(rutas)} />
              <CartelKori
                estado={estadoKori}
                dentroDe="p-3 md:p-4"
                accion={
                  hayKori && estadoKori === "listo" ? (
                    <button type="button" onClick={deshacerKori} className="font-medium text-teal underline">
                      {l.deshacer}
                    </button>
                  ) : undefined
                }
              />
            </section>

            <Campo
              etiqueta={conVariantes ? e2.nombreVariantes : t.nombre}
              name="nombre"
              requerido
              placeholder={t.nombrePlaceholder}
              value={nombre}
              onChange={(ev) => editar("nombre")(ev.target.value)}
              kori={deKori.has("nombre")}
              trabajando={brillo("nombre")}
              error={e.nombre}
            />
            {conVariantes ? (
              <p className="text-sm text-texto-2">{t.tarjetas.precioVariantes}</p>
            ) : (
              <>
                <CampoDinero
                  etiqueta={t.precio}
                  name="precio"
                  requerido
                  placeholder={t.precioPlaceholder}
                  value={precio}
                  onChange={(ev) => setPrecio(ev.target.value)}
                  error={e.precio}
                />
                {/* Ya no se edita aquí (las ofertas van por Ofertas), pero un producto que lo traía no lo pierde al guardar */}
                {v.precio_anterior ? <input type="hidden" name="precio_anterior" defaultValue={v.precio_anterior} /> : null}
              </>
            )}
          </Card>
        </div>

        <div className="flex min-w-0 flex-col gap-4 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <Card className="flex flex-col gap-4">
            <SelectorCategoria
              etiqueta={t.categoria}
              valor={categoria}
              onCambio={editar("categoria")}
              error={e.categoria}
              kori={deKori.has("categoria")}
              trabajando={brillo("categoria")}
            />
            {!conVariantes && (
              <div className="sm:max-w-60">
                <Cantidad valor={cantidad} onCambio={setCantidad} error={e.cantidad} etiqueta={preparo ? t.cantidadPreparo : undefined} />
              </div>
            )}
            <div className="flex flex-col gap-1.5">
              <Etiqueta htmlFor={`${id}-descripcion`} kori={deKori.has("descripcion")}>
                {t.descripcionCampo}
              </Etiqueta>
              <Textarea
                id={`${id}-descripcion`}
                name="descripcion"
                rows={3}
                value={descripcion}
                onChange={(ev) => editar("descripcion")(ev.target.value)}
                className={`w-full ${brillo("descripcion") ? TRABAJANDO_KORI : ""} ${deKori.has("descripcion") ? MARCA_KORI : ""}`}
              />
            </div>
          </Card>

          {/* Lo opcional es un botón «+»: se abre solo si hace falta */}
          <div className="flex flex-wrap items-start gap-2">
              {!conVariantes && !variantesIniciales && (
                <BotonKora type="button" variante="secundario" onClick={pasarAVariantes}>
                  <Icon nombre="mas" className="size-4" />
                  {b.variantes.pastilla}
                </BotonKora>
              )}
              <BloqueForm
                pastilla={b.masInfo.pastilla}
                titulo={b.masInfo.titulo}
                ayuda={b.masInfo.ayuda}
                opcional
                kori={deKori.has("marca") || extrasKori.detalles || extrasKori.condicion}
                resumen={[marca.trim(), condicion === "usado" ? t.usado : t.nuevo].filter(Boolean).join(" · ")}
                abierto={estaAbierto("masInfo")}
                onAlternar={() => alternar("masInfo")}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Campo
                    etiqueta={t.marca}
                    name="marca"
                    list={`${id}-marcas`}
                    placeholder={t.marcaPlaceholder}
                    value={marca}
                    onChange={(ev) => editar("marca")(ev.target.value)}
                    kori={deKori.has("marca")}
                    trabajando={brillo("marca")}
                  />
                  <fieldset className="flex flex-col gap-1.5">
                    <legend className="mb-1.5 text-sm font-medium">{t.condicion}</legend>
                    <div className="flex flex-wrap gap-2">
                      {(["nuevo", "usado"] as const).map((c) => (
                        <OpcionRadio key={c} name="condicion" value={c} checked={condicion === c} onChange={() => setCondicion(c)} titulo={t[c]} />
                      ))}
                    </div>
                  </fieldset>
                </div>
                <datalist id={`${id}-marcas`}>
                  {sugerencias.marcas.map((m) => (
                    <option key={m} value={m} />
                  ))}
                </datalist>
                {condicion === "usado" && (
                  <div className="flex flex-col gap-1.5">
                    <Etiqueta htmlFor={`${id}-estado`}>{t.estadoDetalle.etiqueta}</Etiqueta>
                    <input
                      id={`${id}-estado`}
                      name="estado_detalle"
                      maxLength={200}
                      defaultValue={v.estado_detalle}
                      placeholder={t.estadoDetalle.placeholder}
                      className={estiloCampo}
                    />
                  </div>
                )}
                <DetallesProducto filas={detalles} onCambio={setDetalles} />
              </BloqueForm>

              {/* Con una sola versión los costos se piden en la línea de la ficha; con variantes, los compartidos van aquí */}
              {conVariantes && (
                <BloqueForm
                  pastilla={b.costos.pastilla}
                  titulo={b.costos.titulo}
                  ayuda={b.costos.ayuda}
                  opcional
                  resumen={b.costos.compartidos}
                  abierto={estaAbierto("costos", false, errorCostos)}
                  onAlternar={() => alternar("costos", false, errorCostos)}
                >
                  <p className="text-sm text-texto-2">{e2.grupo.compartidos}</p>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {costosExtra.map((k) => (
                      <CampoDinero key={k} etiqueta={t[k]} name={k} defaultValue={extrasPrevios[k] ?? v[k]} error={e[k]} />
                    ))}
                  </div>
                </BloqueForm>
              )}
          </div>

          {/* Sus opciones: a la vista en cuanto se dice que las tiene (en vez de un botón «+» escondido) */}
          {conVariantes && (
            <Card className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <h2 className="text-base font-semibold">{t.opciones.titulo}</h2>
                <p className="text-sm text-texto-2">{t.opciones.ayuda}</p>
              </div>
              {extrasKori.variantes && <p className="text-sm font-medium">{l.variantesVistas}</p>}
              <EditorVariantes
                deKori={extrasKori.variantes}
                negocioId={negocioId}
                fotosProducto={rutas}
                estado={editor}
                onCambio={setEditor}
                error={e.variantes}
                idLibre={editando && !variantesIniciales ? modo.id : null}
              />
              {variantesIniciales ? (
                <p className="text-sm text-texto-2">{t.tipo.bloqueado}</p>
              ) : (
                <BotonKora type="button" variante="secundario" className="self-start" onClick={() => setTipo("simple")}>
                  {t.tarjetas.quitarVariantes}
                </BotonKora>
              )}
            </Card>
          )}
          {(!conVariantes || preparo) && <CostoDeLaFicha {...propiedadCosto} conVariantes={conVariantes} />}
          {conVariantes && preparo && combinaciones(editor).length > 0 && (
            <Card>
              <ExtrasPorOpcion etiquetas={combinaciones(editor)} materiales={materiales} extras={extras} base={base} onExtras={setExtras} onCompras={ponerCompras} />
            </Card>
          )}

          {/* Fuera de los bloques, que vienen cerrados: así se ve sin tener que abrirlos */}
          {/* Si lo prepara, el dinero de los materiales sale cuando se anota su compra (Mis materiales): pedirlo aquí también lo contaría dos veces */}
          {!editando && !preparo && (hayCosto || conVariantes) && (
            <Card>
              <LugarDeCompra cuentas={cuentas} tarjetas={tarjetas} />
            </Card>
          )}

          <MensajeError>{e.general}</MensajeError>
        </div>

      {/* Un solo botón para guardar, justo debajo de la ficha (en la angosta, al final de todo). */}
      <div className="flex flex-col gap-3 lg:sticky lg:top-4 lg:col-start-1 lg:row-start-2">
        <BotonKora type="submit" disabled={pendiente} className="w-full">
          <Icon nombre="check" className="size-4" />
          {guardarTexto}
        </BotonKora>
        {editando ? (
          <EnlaceKora href={`/productos/${modo.codigo}`} variante="secundario" className="w-full">
            {e2.cancelar}
          </EnlaceKora>
        ) : null}
      </div>
      </div>
    </form>
  );
}

