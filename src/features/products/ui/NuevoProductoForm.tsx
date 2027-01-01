"use client";

import { useToast } from "@/components/ui/Toast";
import { useRouter } from "next/navigation";
import { useActionState, useCallback, useEffect, useId, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useEnLinea } from "@/lib/useEnLinea";
import { ruta } from "@/lib/ruta";
import { sumarAlQueYaTengo } from "../actions/detalle";
import {
  type Actividad,
  type Cuenta,
  type Tarjeta,
  leerDolares,
  porcentajeDescuento,
  resumenGananciaPorOpcion,
  sufijoDePrecio,
  UNIDAD_POR_DEFECTO,
  UNIDADES_DE_VENTA,
  unidadGuardable,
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
import { GananciaPorOpcion } from "./GananciaPorOpcion";
import { CampoEtiquetas } from "./CampoEtiquetas";
import { ListaDesplegable } from "@/components/ui/ListaDesplegable";
import { DondeSeVende, type PublicarCuando } from "./DondeSeVende";
import { leerEtiquetas, MAX_PROVEEDOR } from "../fichaTienda";
import { SelectorCategoria } from "./SelectorCategoria";
import { EditorVariantes } from "./EditorVariantes";
import { ExtrasPorOpcion, type ExtrasEscritos } from "./ExtrasPorOpcion";
import { combinaciones, estadoDesdeVariantes, estadoVacio, filaDe, type DatosFila, type EstadoEditor } from "../editorVariantes";
import { ZonaFotos } from "./ZonaFotos";
import Link from "next/link";
import { BarraFormulario } from "@/components/ui/BarraFormulario";
import { BotonKora, EnlaceKora } from "@/components/ui/BotonesKora";
import { Interruptor } from "@/components/ui/Interruptor";
import { SeccionFicha, useEnPantallaChica } from "./SeccionFicha";
import { TarjetaAsiSeVera, TarjetaGoogle, type DatosTienda } from "./PanelTienda";
import { formatearDolares } from "@/lib/formato";
import { CampoCodigoBarras } from "./CampoCodigoBarras";
import { Aviso } from "@/components/ui/Aviso";
import { Card } from "@/components/ui/Card";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { Textarea } from "@/components/ui/Textarea";
import { Icon } from "@/components/ui/Icon";
import type { Receta } from "../receta";
import type { Material } from "../repositorioMateriales";

const t = textos.productos.form;
const l = t.kori;
const es = t.estados;

/** Para comparar nombres sin importar mayúsculas, acentos ni espacios de más. */
const normalizar = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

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
  existentes = [],
  primero = false,
  tienda,
}: {
  /** Para el enlace y las vistas previas (Google, «así se verá») */
  tienda: DatosTienda;
  negocioId: string;
  /** Lo que ya tiene el negocio (código, nombre y cuántos quedan): sirve para avisar si el producto ya existe */
  existentes?: readonly { codigo: number; nombre: string; disponibles: number }[];
  /** Es el primer producto del negocio: se le da la bienvenida */
  primero?: boolean;
  /** Las cuentas del negocio, para elegir de cuál salió el dinero de la compra */
  /** (solo al crear; al editar no hay compra) */
  cuentas?: readonly Cuenta[];
  /** Las tarjetas del negocio: también se puede pagar la compra con una */
  tarjetas?: readonly Tarjeta[];
  /** Cómo arranca la ventana de costo: quien viene de «Algo que preparo yo» empieza contando una tanda */
  costoInicial?: "tanda";
  /** Valores con los que arranca el formulario: repetir un producto, o el producto que se edita */
  inicial?: Record<string, string>;
  /** Marcas, proveedores y etiquetas que ya usó, para completar mientras escribe */
  sugerencias: { marcas: string[]; categorias: string[]; proveedores: string[]; etiquetas: string[] };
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
  // Los errores de campo salen en un resumen arriba (y la vista va hacia él): no se repiten como aviso flotante
  const e = estado.errores ?? {};
  const mensajesError = Object.entries(e).filter(([k, m]) => k !== "general" && m).map(([, m]) => m as string);
  const resumenErrores = useRef<HTMLDivElement>(null);
  // Si algo falló, se lleva la vista al resumen: en el celular los campos con error pueden quedar muy abajo
  useEffect(() => {
    if (mensajesError.length) resumenErrores.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo cuando llega un resultado nuevo de la acción
  }, [estado]);
  const enLinea = useEnLinea();
  const router = useRouter();
  const { avisar } = useToast();
  const [sumando, empezarSuma] = useTransition();
  const [parecidoDescartado, setParecidoDescartado] = useState("");
  const v = estado.valores ?? inicial ?? {};
  // La tienda: si se muestra y cómo aparece en Google (vacío = el texto de siempre)
  const [visible, setVisible] = useState(v.visible_en_tienda !== "0");
  const [seoTitulo, setSeoTitulo] = useState(v.seo_titulo ?? "");
  const [seoDescripcion, setSeoDescripcion] = useState(v.seo_descripcion ?? "");
  // Dónde se vende y cómo se ordena: la caja, el destacado, cuándo se publica, las etiquetas y el proveedor
  const [venderEnCaja, setVenderEnCaja] = useState(v.vender_en_caja !== "0");
  const [destacado, setDestacado] = useState(v.destacado_en_tienda === "1");
  const [publicar, setPublicar] = useState<PublicarCuando>(v.publicar === "programar" ? "programar" : "ahora");
  const [fechaPublicar, setFechaPublicar] = useState(v.publicar_en ?? "");
  const [etiquetas, setEtiquetas] = useState<string[]>(() => leerEtiquetas(v.etiquetas));
  const [proveedor, setProveedor] = useState(v.proveedor ?? "");
  const [precioAntes, setPrecioAntes] = useState(v.precio_anterior ?? "");
  const [unidad, setUnidad] = useState<string>(unidadGuardable(v.unidad) ?? UNIDAD_POR_DEFECTO);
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
  const [incluyeIva, setIncluyeIva] = useState(v.incluye_iva === "on");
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
    ficha: { nombre, categoria, marca, descripcion, condicion, detalles, estadoDetalle },
    setEstadoDetalle,
    setCondicion,
    setDetalles,
    deKori,
    estadoKori,
    extrasKori,
    hayKori,
    brillo,
    cambiarFotos,
    leerAhora,
    editar,
    deshacerKori,
    aceptarKori,
    cerrarCartel,
    noVisto,
    modelosSupuestos,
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
    seo: { titulo: seoTitulo, descripcion: seoDescripcion, ponerTitulo: setSeoTitulo, ponerDescripcion: setSeoDescripcion },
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
  // Con variantes: lo que comparten todas (envío, importación…) y cuánto deja cada opción, para tener a la vista el resumen
  const [compartidos, setCompartidos] = useState<Record<string, string>>({});
  const valorCompartido = (k: string) => compartidos[k] ?? extrasPrevios[k] ?? v[k] ?? "";
  // A quién se lo compra: va en el costo, junto a lo que pagó
  const campoProveedor = (
    <>
      <Campo
        etiqueta={t.proveedor.etiqueta}
        name="proveedor"
        list={`${id}-proveedores`}
        maxLength={MAX_PROVEEDOR}
        placeholder={t.proveedor.placeholder}
        value={proveedor}
        onChange={(ev) => setProveedor(ev.target.value)}
      />
      <datalist id={`${id}-proveedores`}>
        {sugerencias.proveedores.map((p) => (
          <option key={p} value={p} />
        ))}
      </datalist>
    </>
  );
  // El precio de antes: con un precio más alto que el de venta, es un descuento; si no, no es una oferta
  const antesCentavos = leerDolares(precioAntes);
  const descuento: "mal" | number | null =
    precioAntes.trim() === ""
      ? null
      : antesCentavos === null
        ? "mal"
        : precioCentavos === null
          ? null
          : antesCentavos <= precioCentavos
            ? "mal"
            : porcentajeDescuento(antesCentavos, precioCentavos);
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
  const resumenOpciones = conVariantes
    ? resumenGananciaPorOpcion(
        combinaciones(editor).map((etiqueta) => ({ precio: leerDolares(filaDe(editor, etiqueta).precio), costo: leerDolares(filaDe(editor, etiqueta).compra) })),
        costosExtra.flatMap((k) => leerDolares(valorCompartido(k)) ?? []),
      )
    : null;
  const propiedadCosto = { valores: v, extras: costosExtra, unidades, precio: precioCentavos, materiales, receta, modoInicial: costoInicial, onUsarPrecio: (centavos: number) => setPrecio(dolaresTexto(centavos)), onCosto: setHayCostoDe, onPreparo: setPreparo, onBase: setBase };
  const guardarTexto = pendiente ? (editando ? e2.guardando : t.guardando) : editando ? e2.guardar : t.guardar;

  // Al editar, el enlace ya tiene su código; al crear se arma al guardar
  const tiendaConCodigo: DatosTienda = { ...tienda, codigo: editando ? modo.codigo : undefined };
  const listoParaGuardar = nombre.trim().length > 0 && (conVariantes || precio.trim().length > 0);

  // Si ya tiene uno con ese nombre, se pregunta antes de crear otro igual: lo más probable es que solo lleguen más unidades
  const clave = normalizar(nombre);
  const parecido = !editando && clave.length >= 3 ? existentes.find((x) => normalizar(x.nombre) === clave) : undefined;
  const verParecido = parecido !== undefined && parecidoDescartado !== clave;
  const bienvenida = primero && !editando && rutas.length === 0 && !nombre.trim();
  const sumarAlExistente = () => {
    if (!parecido) return;
    empezarSuma(async () => {
      const r = await sumarAlQueYaTengo(parecido.codigo, unidades);
      if ("error" in r) {
        avisar(r.error || es.parecido.error, { tipo: "error" });
        return;
      }
      avisar(es.parecido.sumado(unidades, parecido.nombre), { tipo: "exito" });
      router.push(ruta(`/productos/${parecido.codigo}`));
    });
  };

  // Donde sube el resumen de ganancia en pantallas grandes (la columna derecha)
  const [ranura, setRanura] = useState<HTMLElement | null>(null);
  const pantallaChica = useEnPantallaChica();

  return (
    <form
      data-formulario="producto"
      id="form-producto"
      ref={formulario}
      action={accion}
      onKeyDown={atajosDeFormulario}
      className="flex flex-col gap-4"
    >
      <input type="hidden" name="tipo" value={tipo} />
      {!enLinea && (
        <Aviso tipo="alerta">
          <b className="font-semibold">{es.sinInternet}.</b> {es.sinInternetTexto}
        </Aviso>
      )}
      {mensajesError.length > 0 && (
        <div ref={resumenErrores} role="alert" className="flex flex-col gap-1 rounded-xl bg-estado-error-fondo px-3.5 py-3 text-estado-error-texto">
          <p className="font-semibold">{es.errores.titulo}</p>
          <p className="text-sm">{es.errores.ayuda}</p>
          <ul className="list-disc pl-5 text-sm">
            {mensajesError.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      {bienvenida && (
        <div className="flex animate-entra items-center gap-3 rounded-tarjeta bg-estado-accion-fondo p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/kora/kori-saludo.svg" alt="" aria-hidden="true" className="aspect-square size-16 shrink-0 object-contain" />
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-estado-accion-texto">{es.primero.titulo}</h2>
            <p className="text-sm text-texto-2">{es.primero.texto}</p>
          </div>
        </div>
      )}
      {/* Una sola pantalla: a la izquierda lo que se define del producto, de arriba abajo en el orden en que se piensa (qué es,
          cuánto cuesta venderlo, cuánto costó, cuántos hay, qué opciones tiene); a la derecha, cómo se organiza. Lo único
          obligatorio es el nombre y el precio: todo lo demás se puede completar después. */}
      <div className="grid w-full grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="flex min-w-0 flex-col gap-4">
          <SeccionFicha titulo={b.fotos.titulo} ayuda={b.fotos.ayuda}>
            <ZonaFotos
              negocioId={negocioId}
              rutas={rutas}
              onCambio={cambiarFotosYVariantes}
              conKori
              variantesDe={variantesDeFotos}
              dentroDe="p-4"
            />
            <input type="hidden" name="fotos" value={JSON.stringify(rutas)} />
            <CartelKori
              estado={estadoKori}
              onOtraFoto={() => document.querySelector<HTMLElement>("[data-otra-foto]:not([disabled])")?.click()}
              onCerrar={cerrarCartel}
              onLeer={leerAhora}
              propuesta={
                hayKori
                  ? {
                      campos: deKori.size + Number(extrasKori.detalles) + Number(extrasKori.condicion) + Number(extrasKori.variantes) + Number(extrasKori.estado) + Number(extrasKori.seo),
                      noVisto: noVisto.length ? noVisto.map((c) => ({ marca: l.noViMarca, categoria: l.noViCategoria, detalles: l.noViDetalles })[c]).join(" ni ") : null,
                      porRevisar: modelosSupuestos ? l.modelosSupuestos : null,
                      onAceptar: aceptarKori,
                      onQuitar: deshacerKori,
                    }
                  : undefined
              }
            />
            {!editando && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <p className="text-sm text-texto-2 max-sm:w-full">{t.varios.pregunta}</p>
                {[
                  { href: "/productos/lote" as const, icono: "camara" as const, etiqueta: t.varios.fotos, ayuda: t.varios.fotosAyuda },
                  { href: "/productos/importar" as const, icono: "hoja" as const, etiqueta: t.varios.importar, ayuda: t.varios.importarAyuda },
                ].map((o) => (
                  <Link
                    key={o.href}
                    href={o.href}
                    title={o.ayuda}
                    className="inline-flex h-10 items-center gap-2 rounded-xl border border-linea bg-superficie px-3 text-sm font-medium transition-colors hover:bg-superficie-2 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden max-sm:w-full"
                  >
                    <Icon nombre={o.icono} className="size-4 text-primary" />
                    {o.etiqueta}
                  </Link>
                ))}
              </div>
            )}
          </SeccionFicha>

          <SeccionFicha titulo={b.informacion.titulo} ayuda={b.informacion.ayuda} kori={deKori.has("nombre") || deKori.has("descripcion") || deKori.has("marca") || deKori.has("categoria")}>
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
                <input id={`${id}-estado`} name="estado_detalle" maxLength={200} value={estadoDetalle} onChange={(ev) => setEstadoDetalle(ev.target.value)} placeholder={t.estadoDetalle.placeholder} className={estiloCampo} />
              </div>
            )}
            <SelectorCategoria
            etiqueta={t.categoria}
            valor={categoria}
            categorias={sugerencias.categorias}
            onCambio={editar("categoria")}
            error={e.categoria}
            kori={deKori.has("categoria")}
            trabajando={brillo("categoria")}
            />
            <CampoEtiquetas valor={etiquetas} onCambio={setEtiquetas} sugerencias={sugerencias.etiquetas} />
          </SeccionFicha>

          {verParecido && parecido && (
            <div role="status" className="flex flex-col gap-3 rounded-tarjeta bg-estado-aviso-fondo p-4 text-estado-aviso-texto">
              <div>
                <h2 className="text-base font-semibold leading-tight">{es.parecido.titulo(parecido.nombre)}</h2>
                <p className="mt-0.5 text-sm">
                  {es.parecido.quedan(parecido.disponibles)} {es.parecido.pregunta}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <BotonKora type="button" variante="secundario" disabled={sumando} onClick={sumarAlExistente}>
                  {es.parecido.sumar(unidades)}
                </BotonKora>
                <BotonKora type="button" variante="secundario" onClick={() => setParecidoDescartado(clave)}>
                  {es.parecido.otro}
                </BotonKora>
              </div>
            </div>
          )}

          {/* Las variantes siempre a la vista, con su interruptor: así no hay que buscar un botón «+» para saber que existen */}
          <SeccionFicha
            titulo={b.variantes.titulo}
            kori={extrasKori.variantes}
            ayuda={conVariantes ? (extrasKori.variantes ? l.variantesVistas : t.opciones.ayuda) : t.tarjetas.variantesTexto}
            resumen={conVariantes ? b.resumen.variantes(combinaciones(editor).length) : b.resumen.sinVariantes}
            abrir={conVariantes || Boolean(e.variantes)}
            derecha={
              <Interruptor
                soloSwitch
                titulo={t.variantes.activar}
                activo={conVariantes}
                disabled={Boolean(variantesIniciales)}
                onCambio={(activo) => (activo ? pasarAVariantes() : setTipo("simple"))}
              />
            }
          >
            {conVariantes && (
              <>
                <EditorVariantes
                  deKori={extrasKori.variantes}
                  negocioId={negocioId}
                  fotosProducto={rutas}
                  estado={editor}
                  onCambio={setEditor}
                  error={e.variantes}
                  idLibre={editando && !variantesIniciales ? modo.id : null}
                />
                {variantesIniciales && <p className="text-sm text-texto-2">{t.tipo.bloqueado}</p>}
              </>
            )}
          </SeccionFicha>

          {/* Precio, costo y cuenta de pago: una sola tarjeta con tres partes, porque se llenan juntas y se leen juntas */}
          <Card className="flex min-w-0 flex-col gap-5">
            <h2 className="text-lg font-semibold leading-tight">{b.precioYCosto.titulo}</h2>
          <SeccionFicha plana titulo={b.precio.titulo} ayuda={conVariantes ? t.tarjetas.precioVariantes : undefined}>
            {/* Los tres campos del precio en una fila: cada uno con su etiqueta arriba y la explicación una sola vez, debajo */}
            <div className={`grid grid-cols-1 gap-4 sm:items-start ${conVariantes ? "sm:max-w-60" : "sm:grid-cols-3"}`}>
              {!conVariantes && (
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
                  <CampoDinero
                    etiqueta={t.precioAntes.etiqueta}
                    name="precio_anterior"
                    placeholder={t.precioAntes.placeholder}
                    value={precioAntes}
                    onChange={(ev) => setPrecioAntes(ev.target.value)}
                    error={e.precio_anterior}
                  />
                </>
              )}
              <div className="flex flex-col gap-1.5">
                <Etiqueta htmlFor="unidad-de-venta">{t.unidadDeVenta.etiqueta}</Etiqueta>
                <ListaDesplegable
                  id="unidad-de-venta"
                  variante="campo"
                  name="unidad"
                  valor={unidad}
                  alCambiar={setUnidad}
                  placeholder={t.unidadDeVenta.etiqueta}
                  opciones={UNIDADES_DE_VENTA.map((u) => ({ valor: u, etiqueta: t.unidadDeVenta[u].nombre }))}
                />
              </div>
            </div>
            {!conVariantes && (
              <p className={`-mt-1 text-sm ${descuento === "mal" ? "text-error" : "text-texto-2"}`} aria-live="polite">
                {descuento === "mal" ? t.precioAntes.error : typeof descuento === "number" ? t.precioAntes.descuento(descuento) : t.precioAntes.ayuda}
                {unidad !== UNIDAD_POR_DEFECTO && ` ${t.unidadDeVenta.ayuda}`}
              </p>
            )}
            {conVariantes && unidad !== UNIDAD_POR_DEFECTO && <p className="-mt-1 text-sm text-texto-2">{t.unidadDeVenta.ayuda}</p>}
            <Interruptor name="incluye_iva" titulo={t.iva.titulo} ayuda={t.iva.ayuda} activo={incluyeIva} onCambio={setIncluyeIva} />
          </SeccionFicha>

          <CostoDeLaFicha {...propiedadCosto} conVariantes={conVariantes} ranuraGanancia={pantallaChica ? null : ranura} proveedor={campoProveedor} plana className="border-t border-linea pt-5" />

          {/* Si lo prepara, el dinero de los materiales sale cuando se anota su compra (Mis materiales): pedirlo aquí también lo contaría dos veces */}
          {!editando && !preparo && (hayCosto || conVariantes) && (
            <SeccionFicha plana className="border-t border-linea pt-5" titulo={textos.gestion.compra.titulo}>
              <LugarDeCompra cuentas={cuentas} tarjetas={tarjetas} conTitulo={false} />
            </SeccionFicha>
          )}
          </Card>

          {/* Con variantes, los costos compartidos de todas van aquí */}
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
                  <CampoDinero key={k} etiqueta={t[k]} name={k} value={valorCompartido(k)} onChange={(ev) => setCompartidos((c) => ({ ...c, [k]: ev.target.value }))} error={e[k]} />
                ))}
              </div>
            </BloqueForm>
          )}
          {conVariantes && (ranura && !pantallaChica ? createPortal(<GananciaPorOpcion resumen={resumenOpciones} />, ranura) : resumenOpciones && <GananciaPorOpcion resumen={resumenOpciones} />)}
          {conVariantes && preparo && combinaciones(editor).length > 0 && (
            <Card>
              <ExtrasPorOpcion etiquetas={combinaciones(editor)} materiales={materiales} extras={extras} base={base} onExtras={setExtras} onCompras={ponerCompras} />
            </Card>
          )}

          {!conVariantes && (
            <SeccionFicha titulo={b.cantidad.titulo} resumen={b.resumen.unidades(unidades)} abrir={Boolean(e.cantidad || e.codigo_barras)}>
              {/* Una sola fila: cuántas hay y sus dos códigos. La cantidad no repite su etiqueta (ya la dice el título), salvo si lo prepara */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-[10rem_minmax(0,1fr)_minmax(0,1fr)] sm:items-end">
                <Cantidad valor={cantidad} onCambio={setCantidad} error={e.cantidad} etiqueta={preparo ? t.cantidadPreparo : undefined} etiquetaOculta={!preparo} />
                <Campo etiqueta={t.sku.etiqueta} name="sku" maxLength={40} placeholder={t.sku.placeholder} defaultValue={v.sku} />
                <CampoCodigoBarras inicial={v.codigo_barras} error={e.codigo_barras} />
              </div>
            </SeccionFicha>
          )}



          <SeccionFicha
            titulo={b.detalles.titulo}
            ayuda={b.detalles.ayuda}
            kori={extrasKori.detalles}
            resumen={detalles.length ? b.resumen.detalles(detalles.length) : b.resumen.sinDetalles}
            abrir={extrasKori.detalles}
          >
            <DetallesProducto filas={detalles} onCambio={setDetalles} />
          </SeccionFicha>

          <DondeSeVende
            tienda={tiendaConCodigo}
            conVariantes={conVariantes}
            visible={visible}
            onVisible={setVisible}
            venderEnCaja={venderEnCaja}
            onCaja={setVenderEnCaja}
            destacado={destacado}
            onDestacado={setDestacado}
            publicar={publicar}
            onPublicar={setPublicar}
            fecha={fechaPublicar}
            onFecha={setFechaPublicar}
          />

          <TarjetaGoogle
            tienda={tiendaConCodigo}
            nombre={nombre}
            descripcionDeSiempre={descripcion.trim() || textos.vitrina.seo.descripcionProducto(nombre.trim() || textos.productos.form.google.sinNombre, precioCentavos === null ? "" : formatearDolares(precioCentavos), tienda.nombre)}
            titulo={seoTitulo}
            descripcion={seoDescripcion}
            onTitulo={setSeoTitulo}
            onDescripcion={setSeoDescripcion}
            abrir={extrasKori.seo}
            kori={extrasKori.seo}
          />


          <MensajeError>{e.general}</MensajeError>
        </div>

        {/* Solo lo que conviene tener siempre a la vista mientras escribes: cómo se ve y cuánto ganas. Sin desplazamiento propio */}
        <div className="flex min-w-0 flex-col gap-4 lg:sticky lg:top-0">
          <TarjetaAsiSeVera
            tienda={tiendaConCodigo}
            foto={rutas[0] ?? null}
            categoria={categoria}
            nombre={nombre}
            precio={conVariantes ? textos.productos.form.asi.variasOpciones : precioCentavos === null ? null : `${formatearDolares(precioCentavos)}${sufijoDePrecio(unidad, t.unidadDeVenta)}`}
            oculto={!visible}
          />
          {/* Aquí sube el resumen de ganancia en pantallas grandes */}
          <div ref={setRanura} className="empty:hidden" />
        </div>
      </div>

      {/* Guardar siempre a la vista: dice qué falta y deja cancelar o guardar */}
      <BarraFormulario>
        <p role="status" className={`min-w-0 flex-1 truncate text-sm ${listoParaGuardar ? "font-medium text-estado-ok-texto" : "text-texto-2"}`}>
          {listoParaGuardar ? b.barra.listo : b.barra.falta}
        </p>
        <EnlaceKora href={editando ? `/productos/${modo.codigo}` : "/productos"} variante="secundario" className="max-sm:hidden">
          {e2.cancelar}
        </EnlaceKora>
        <BotonKora type="submit" disabled={pendiente || !enLinea}>
          <Icon nombre="check" className="size-4" />
          {enLinea ? guardarTexto : es.guardarSinRed}
        </BotonKora>
      </BarraFormulario>
    </form>
  );
}
