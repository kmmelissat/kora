"use client";

import { mismaCategoria } from "@/features/categories/nombres";
import Image from "next/image";
import { useActionState, useId, useState, useTransition } from "react";
import { costoUnitario, gananciaDeLote, leerDolares, lecturaDeGanancia, repartirCostosDeLote, type Cuenta, type MontosPorRubro, type Tarjeta } from "@/domain/index";
import { BarraFormulario } from "@/components/ui/BarraFormulario";
import { BotonKora, EnlaceKora } from "@/components/ui/BotonesKora";
import { Card } from "@/components/ui/Card";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Icon } from "@/components/ui/Icon";
import { Interruptor } from "@/components/ui/Interruptor";
import { StatusChip } from "@/components/ui/StatusChip";
import { MensajeError } from "@/components/ui/MensajeError";
import { ListaDesplegable } from "@/components/ui/ListaDesplegable";
import { OpcionRadio } from "@/components/ui/OpcionRadio";
import { Textarea } from "@/components/ui/Textarea";
import { urlFoto } from "@/lib/fotos";
import { formatearDolares } from "@/lib/formato";
import { textos } from "@/lib/textos";
import { crearLote, type EstadoLote } from "../actions/lote";
import { sugerirFicha } from "../actions/nuevo";
import { MAX_SKU } from "../fichaVenta";
import { MAXIMO_LOTE } from "../limites";
import { variantesDeOpciones, type VariantesDeLote } from "../variantesDeLote";
import { CartelKori } from "./CartelKori";
import { Campo, CampoDinero, Etiqueta } from "./campos";
import { GuiaDeLote } from "./GuiaDeLote";
import { LugarDeCompra } from "./LugarDeCompra";
import { VariantesDeLote as TablaDeVariantes } from "./VariantesDeLote";
import { ZonaFotos } from "./ZonaFotos";

const t = textos.productos.lote;
const f = textos.productos.form;

/** Las categorías del negocio como opciones; la que propuso Kori y aún no existe también aparece, para poder verla y quitarla */
function opcionesDeCategoria(propias: readonly string[], elegida: string | undefined) {
  const nombres = elegida && !propias.some((c) => mismaCategoria(c, elegida)) ? [...propias, elegida] : propias;
  return nombres.map((nombre) => ({ valor: nombre, etiqueta: nombre }));
}

/** Lo que pasa por cada unidad que se crea: un producto simple es una, uno con variantes son tantas como variantes. */
type Pieza = { ruta: string; cantidad: number; precio: number | null; propio: number | null };

/** Varios productos a la vez: Kori lee cada foto y llena lo que ve (nombre, categoría, marca, descripción, variantes); cada producto lleva su precio y sus unidades, y lo que costó la compra se reparte entre todos. */
export function LoteForm({
  negocioId,
  cuentas,
  tarjetas = [],
  fotosIniciales = [],
  categoriasDelNegocio = [],
}: {
  negocioId: string;
  /** Los nombres de las categorías del negocio, en su orden */
  categoriasDelNegocio?: readonly string[];
  cuentas: readonly Cuenta[];
  tarjetas?: readonly Tarjeta[];
  /** Fotos que ya se subieron en Nuevo producto y se traen aquí */
  fotosIniciales?: string[];
}) {
  const id = useId();
  const [estado, accion, pendiente] = useActionState<EstadoLote, FormData>(crearLote, {});
  const [rutas, setRutas] = useState<string[]>(fotosIniciales);
  // Lo que se escribe por producto se guarda por ruta: si se quita una foto, no se corren las demás.
  const [nombres, setNombres] = useState<Record<string, string>>({});
  const [precios, setPrecios] = useState<Record<string, string>>({});
  const [cantidades, setCantidades] = useState<Record<string, string>>({});
  // Lo opcional de cada producto: la descripción (Kori la propone), la marca y su código propio
  const [descripciones, setDescripciones] = useState<Record<string, string>>({});
  const [marcas, setMarcas] = useState<Record<string, string>>({});
  const [skus, setSkus] = useState<Record<string, string>>({});
  // Las variantes que Kori vio en una foto (las filas de la tabla) y cuáles de ellas supuso
  const [variantes, setVariantes] = useState<Record<string, VariantesDeLote>>({});
  const [supuestas, setSupuestas] = useState<Set<string>>(new Set());
  // Las unidades que llevan todos los que no pusieron las suyas
  const [cantidadComun, setCantidadComun] = useState("");
  const [sugeridos, setSugeridos] = useState<Set<string>>(new Set());
  const [precio, setPrecio] = useState("");
  const [compra, setCompra] = useState<Record<string, string>>({});
  const [reparto, setReparto] = useState<"unidades" | "valor">("unidades");
  // ¿Se pagó todo junto? Si no se sabe, no se pide nada del costo
  const [modoCosto, setModoCosto] = useState<"no_se" | "junto" | "cada">("no_se");
  const [costosPropios, setCostosPropios] = useState<Record<string, string>>({});
  // El panel de «Costos» de la barra de abajo (sus campos siguen en el formulario aunque esté cerrado)
  const [costosAbierto, setCostosAbierto] = useState(false);
  const [aviso, setAviso] = useState("");
  // Lo que Kori puso en cada producto (para marcarlo y para quitarlo si no sirve) y cómo va la lectura
  const [porKori, setPorKori] = useState<Record<string, { categoria?: string; descripcion?: string; marca?: string }>>({});
  const [lectura, setLectura] = useState({ hechas: 0, total: 0 });
  const [resultado, setResultado] = useState<{ tipo: "" | "listo" | "sin_ia" | "borrosa"; campos: number; productos: number }>({ tipo: "", campos: 0, productos: 0 });
  const [cartelCerrado, setCartelCerrado] = useState(false);
  // La categoría de todos, y la de cada producto si es distinta (Kori propone una por foto)
  const [categoria, setCategoria] = useState("");
  const [categorias, setCategorias] = useState<Record<string, string>>({});
  const [visibleEnTienda, setVisibleEnTienda] = useState(true);
  const [leyendo, empezarLectura] = useTransition();
  // Las fotos que Kori ya leyó o que la persona decidió llenar ella: a esas ya no se les ofrece leerlas
  const [vistas, setVistas] = useState<Set<string>>(new Set());

  const precioComun = precio.trim() ? leerDolares(precio) : null;
  const unidadesDe = (texto: string | undefined) => Math.max(Math.floor(Number(texto || cantidadComun || 1)) || 1, 1);
  const costoPropioDe = (texto: string | undefined) => (modoCosto === "cada" && texto?.trim() ? leerDolares(texto) : null);

  // Cada unidad que se crea, en orden: una por producto simple y una por cada variante
  const piezas: Pieza[] = rutas.flatMap((ruta) => {
    const v = variantes[ruta];
    if (v) {
      return v.filas.map((fila) => ({
        ruta,
        cantidad: unidadesDe(fila.cantidad),
        precio: fila.precio.trim() ? leerDolares(fila.precio) : precioComun,
        propio: costoPropioDe(fila.compra),
      }));
    }
    const propio = precios[ruta]?.trim();
    return [{ ruta, cantidad: unidadesDe(cantidades[ruta]), precio: propio ? leerDolares(propio) : precioComun, propio: costoPropioDe(costosPropios[ruta]) }];
  });
  const inicioDe = (ruta: string) => {
    let n = 0;
    for (const r of rutas) {
      if (r === ruta) return n;
      n += variantes[r]?.filas.length ?? 1;
    }
    return n;
  };
  const piezasDe = (ruta: string) => piezas.filter((p) => p.ruta === ruta);
  const sinPrecio = piezas.some((p) => p.precio === null);
  const sinNombre = rutas.filter((r) => !nombres[r]?.trim()).length;
  const listo = rutas.length > 0 && sinNombre === 0 && !sinPrecio;
  const filaLista = (ruta: string) => Boolean(nombres[ruta]?.trim()) && piezasDe(ruta).every((p) => p.precio !== null);
  const listosN = rutas.filter(filaLista).length;

  // Lo que costó la compra, repartido entre las unidades
  const montos: MontosPorRubro = {};
  for (const [campo, tipo] of [["compra", "compra"], ["envio", "envio"], ["importacion", "importacion"], ["otro", "otro"]] as const) {
    const monto = modoCosto !== "no_se" && compra[campo]?.trim() ? leerDolares(compra[campo]) : null;
    if (monto !== null) montos[tipo] = monto;
  }
  const propios = piezas.map((p) => p.propio);
  const hayCosto = Object.keys(montos).length > 0 || propios.some((p) => p !== null);
  const paraRepartir = piezas.map((p) => ({ cantidad: p.cantidad, precio: p.precio ?? 0 }));
  const { porUnidad, compartido } = repartirCostosDeLote({ montos, segun: reparto, piezas: paraRepartir, propios });
  // Cuando cada uno costó distinto, el que se dejó sin su costo queda marcado (el envío compartido no cuenta como su costo)
  const sinCostoPropio = modoCosto === "cada" ? propios.filter((p) => p === null).length : 0;
  const ganancia = hayCosto && !sinPrecio ? gananciaDeLote(paraRepartir, compartido) : null;
  // Lo que se pagó en total y lo que se cobraría por todo: la barra de abajo lo dice siempre que haya un costo
  const pagado = compartido.reduce((suma, c) => suma + c, 0);
  const ventas = piezas.reduce((suma, p) => suma + (p.precio ?? 0) * p.cantidad, 0);
  const lecturaLote = ganancia !== null ? lecturaDeGanancia(ventas, pagado) : null;
  const brillo = lecturaLote === null || lecturaLote.tipo === "vacio" ? "piensa" : lecturaLote.tipo;

  function ponerNombre(ruta: string, nombre: string) {
    setNombres((n) => ({ ...n, [ruta]: nombre }));
    setSugeridos((s) => {
      const nuevo = new Set(s);
      nuevo.delete(ruta);
      return nuevo;
    });
  }

  // Kori no lee sola: con fotos nuevas pregunta, y si la persona dice que sí lee una por una para no pedirle diez fotos a la IA al mismo tiempo. Solo llena lo vacío.
  const pendientes = rutas.filter((r) => !vistas.has(r) && !nombres[r]?.trim());
  const ofreciendo = pendientes.length > 0 && !leyendo;
  function leerAhora() {
    if (!pendientes.length) return;
    setVistas((v) => new Set([...v, ...pendientes]));
    empezarLectura(async () => {
      setCartelCerrado(false);
      setResultado({ tipo: "", campos: 0, productos: 0 });
      setLectura({ hechas: 0, total: pendientes.length });
      let sinIA = false;
      let fallaron = 0;
      let leidas = 0;
      let campos = 0;
      for (const ruta of pendientes) {
        const r = await sugerirFicha(ruta);
        if ("ficha" in r) {
          leidas++;
          campos++;
          const { ficha } = r;
          setNombres((n) => ({ ...n, [ruta]: n[ruta]?.trim() ? n[ruta] : ficha.nombre }));
          setSugeridos((s) => new Set(s).add(ruta));
          const puso: { categoria?: string; descripcion?: string; marca?: string } = {};
          if (ficha.categoria) {
            campos++;
            puso.categoria = ficha.categoria;
            setCategorias((c) => ({ ...c, [ruta]: c[ruta] || ficha.categoria! }));
          }
          if (ficha.descripcion) {
            campos++;
            puso.descripcion = ficha.descripcion;
            setDescripciones((d) => ({ ...d, [ruta]: d[ruta]?.trim() ? d[ruta] : ficha.descripcion! }));
          }
          if (ficha.marca) {
            campos++;
            puso.marca = ficha.marca;
            setMarcas((m) => ({ ...m, [ruta]: m[ruta]?.trim() ? m[ruta] : ficha.marca! }));
          }
          // Si vio varias versiones (colores, modelos…), arma la tabla de variantes de esa foto
          const armadas = variantesDeOpciones(ficha.opciones);
          if (armadas) {
            campos += armadas.filas.length;
            setVariantes((v) => (v[ruta] ? v : { ...v, [ruta]: armadas }));
            if (ficha.opciones.some((o) => o.sugerida && armadas.nombres.includes(o.nombre.trim().slice(0, 30)))) setSupuestas((s) => new Set(s).add(ruta));
          }
          setPorKori((k) => ({ ...k, [ruta]: puso }));
        } else if (r.error === "sin_ia") {
          sinIA = true;
          break;
        } else fallaron++;
        setLectura((l) => ({ ...l, hechas: l.hechas + 1 }));
      }
      setAviso(sinIA ? "" : fallaron && leidas ? t.algunasFallaron(fallaron) : "");
      setResultado({ tipo: sinIA ? "sin_ia" : leidas ? "listo" : "borrosa", campos, productos: leidas });
    });
  }
  /** «Llenarlo yo»: esas fotos ya no se ofrecen */
  const llenarYo = () => setVistas((v) => new Set([...v, ...pendientes]));
  /** Si se quita una foto y se vuelve a poner, es nueva otra vez: se ofrece otra vez */
  function cambiarFotos(nuevas: string[]) {
    setRutas(nuevas);
    setVistas((v) => new Set([...v].filter((r) => nuevas.includes(r))));
  }

  const quitar = (ruta: string) => cambiarFotos(rutas.filter((r) => r !== ruta));
  // «Todo bien»: queda lo que puso Kori, sin marcas. «Quitar propuestas»: se vacía lo que puso y la persona no tocó.
  function darPorBuenas() {
    setSugeridos(new Set());
    setPorKori({});
    setCartelCerrado(true);
  }
  function quitarPropuestas() {
    const sinLoDeKori = (campo: "categoria" | "descripcion" | "marca") => (antes: Record<string, string>) => {
      const nuevo = { ...antes };
      for (const [ruta, puso] of Object.entries(porKori)) if (puso[campo] !== undefined && nuevo[ruta] === puso[campo]) delete nuevo[ruta];
      return nuevo;
    };
    setNombres((n) => {
      const nuevo = { ...n };
      for (const ruta of sugeridos) delete nuevo[ruta];
      return nuevo;
    });
    setCategorias(sinLoDeKori("categoria"));
    setDescripciones(sinLoDeKori("descripcion"));
    setMarcas(sinLoDeKori("marca"));
    // Las variantes que armó Kori se quitan solo si no se les escribió nada
    setVariantes((v) => {
      const nuevo = { ...v };
      for (const ruta of Object.keys(nuevo)) if (nuevo[ruta].filas.every((fila) => !fila.precio && !fila.cantidad && !fila.compra && !fila.sku)) delete nuevo[ruta];
      return nuevo;
    });
    setSupuestas(new Set());
    darPorBuenas();
  }
  // Escribir un costo en un producto o una variante es decir que cada uno costó distinto
  const ponerCosto = (ruta: string, valor: string) => {
    setCostosPropios((c) => ({ ...c, [ruta]: valor }));
    if (valor.trim() && modoCosto === "no_se") setModoCosto("cada");
  };
  // «No sé»: se borran los costos que ya se habían escrito; «todo junto» los deja guardados pero no los usa
  function elegirModo(modo: "no_se" | "junto" | "cada") {
    setModoCosto(modo);
    if (modo !== "no_se") return;
    setCostosPropios({});
    setVariantes((v) => Object.fromEntries(Object.entries(v).map(([ruta, x]) => [ruta, { ...x, filas: x.filas.map((fila) => ({ ...fila, compra: "" })) }])));
  }
  const ponerFilas = (ruta: string, filas: VariantesDeLote["filas"]) => {
    if (modoCosto === "no_se" && filas.some((fila) => fila.compra.trim())) setModoCosto("cada");
    setVariantes((v) => {
      // Con una sola variante (o ninguna) ya es un producto simple
      if (filas.length < 2) {
        const nuevo = { ...v };
        delete nuevo[ruta];
        return nuevo;
      }
      return { ...v, [ruta]: { ...v[ruta], filas } };
    });
  };
  const unSoloProducto = (ruta: string) =>
    setVariantes((v) => {
      const nuevo = { ...v };
      delete nuevo[ruta];
      return nuevo;
    });

  return (
    <form action={accion} className="flex w-full flex-col gap-4">
      <input type="hidden" name="fotos" value={JSON.stringify(rutas)} />
      <input type="hidden" name="nombres" value={JSON.stringify(rutas.map((r) => nombres[r] ?? ""))} />
      <input type="hidden" name="precios" value={JSON.stringify(rutas.map((r) => precios[r] ?? ""))} />
      <input type="hidden" name="cantidad_comun" value={cantidadComun} />
      <input type="hidden" name="cantidades" value={JSON.stringify(rutas.map((r) => cantidades[r] ?? ""))} />
      <input type="hidden" name="descripciones" value={JSON.stringify(rutas.map((r) => descripciones[r] ?? ""))} />
      <input type="hidden" name="marcas" value={JSON.stringify(rutas.map((r) => marcas[r] ?? ""))} />
      <input type="hidden" name="skus" value={JSON.stringify(rutas.map((r) => skus[r] ?? ""))} />
      <input type="hidden" name="variantes" value={JSON.stringify(rutas.map((r) => variantes[r] ?? null))} />
      <input type="hidden" name="categorias" value={JSON.stringify(rutas.map((r) => categorias[r] ?? ""))} />
      <input type="hidden" name="reparto" value={reparto} />
      <input type="hidden" name="modo_costo" value={modoCosto} />
      <input type="hidden" name="costos" value={JSON.stringify(rutas.map((r) => costosPropios[r] ?? ""))} />

      {rutas.length === 0 && (
        <>
          <Card className="flex flex-col gap-4">
            <ZonaFotos negocioId={negocioId} rutas={rutas} onCambio={cambiarFotos} maximo={MAXIMO_LOTE} conMiniaturas={false} titulo={t.zonaTitulo} recortar={false} />
            <p className="text-center text-sm text-texto-2">{t.ayudaVacio(MAXIMO_LOTE)}</p>
          </Card>
          <GuiaDeLote />
          <MensajeError>{estado.error}</MensajeError>
        </>
      )}

      {rutas.length > 0 && (
        <>
          {/* Kori trabajando: se ve qué foto va y, al terminar, cuánto llenó y cómo deshacerlo */}
          {(ofreciendo || (!cartelCerrado && (leyendo || resultado.tipo !== ""))) && (
            <CartelKori
              estado={ofreciendo ? "ofrece" : leyendo ? "leyendo" : resultado.tipo === "listo" ? "listo" : resultado.tipo === "sin_ia" ? "sin_ia" : "borrosa"}
              frases={[t.kori.mirando(lectura.hechas, lectura.total), t.kori.buscando]}
              textoOferta={t.kori.ofrece(pendientes.length)}
              onLeer={ofreciendo ? leerAhora : undefined}
              propuesta={
                !ofreciendo && resultado.tipo === "listo"
                  ? { campos: resultado.campos, resumen: t.kori.resumen(resultado.campos, resultado.productos), noVisto: null, onAceptar: darPorBuenas, onQuitar: quitarPropuestas }
                  : undefined
              }
              onCerrar={ofreciendo ? llenarYo : resultado.tipo === "borrosa" ? () => setCartelCerrado(true) : undefined}
            />
          )}

          {/* Lo que vale para todos, una sola vez y en una fila: cada producto lo hereda si no pone lo suyo */}
          <div className="flex flex-wrap items-end gap-x-4 gap-y-3 rounded-tarjeta border border-dashed border-linea bg-superficie-2 px-4 py-3">
            <p className="w-full text-sm font-semibold text-texto-2 md:w-auto md:pb-2.5">{t.paraTodos}</p>
            <div className="w-full sm:w-40">
              <CampoDinero etiqueta={t.todosFila.precio} name="precio" placeholder={t.precioPlaceholder} value={precio} onChange={(ev) => setPrecio(ev.target.value)} />
            </div>
            <div className="w-full sm:w-28">
              <Campo
                etiqueta={t.todosFila.unidades}
                inputMode="numeric"
                placeholder="1"
                value={cantidadComun}
                onChange={(ev) => setCantidadComun(ev.target.value.replace(/\D/g, ""))}
              />
            </div>
            <div className="flex w-full flex-col gap-1.5 sm:w-56">
              <Etiqueta htmlFor={`${id}-cat-todas`}>{t.todosFila.categoria}</Etiqueta>
              <ListaDesplegable
                id={`${id}-cat-todas`}
                name="categoria"
                valor={categoria}
                alCambiar={setCategoria}
                opciones={[{ valor: "", etiqueta: f.categorias.sinCategoria }, ...opcionesDeCategoria(categoriasDelNegocio, categoria)]}
                placeholder={t.todosFila.categoria}
              />
            </div>
            <fieldset className="flex flex-col">
              <legend className="sr-only">{f.condicion}</legend>
              <div className="flex flex-wrap gap-2">
                {(["nuevo", "usado"] as const).map((c) => (
                  <OpcionRadio key={c} name="condicion" value={c} defaultChecked={c === "nuevo"} titulo={f[c]} />
                ))}
              </div>
            </fieldset>
            <div className="flex items-center md:ml-auto">
              <input type="hidden" name="visible_en_tienda" value={visibleEnTienda ? "1" : "0"} />
              <Interruptor titulo={f.tienda.mostrar} activo={visibleEnTienda} onCambio={setVisibleEnTienda} />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">{t.piezasTitulo}</h2>
            <p role="status" className="text-sm text-texto-2">
              {(aviso && <span className="text-error">{aviso}</span>) || t.piezas(rutas.length)}
            </p>
          </div>

          <ul className="flex flex-col gap-4">
            {rutas.map((ruta, i) => {
              const v = variantes[ruta];
              const inicio = inicioDe(ruta);
              const costo = v ? null : costoUnitario(porUnidad[inicio]);
              const precioPieza = piezasDe(ruta)[0]?.precio ?? null;
              const gana = costo !== null && precioPieza !== null ? precioPieza - costo : null;
              const sinPrecioN = piezasDe(ruta).filter((p) => p.precio === null).length;
              return (
                <li key={ruta}>
                  <Card className="flex flex-col gap-4 p-3 sm:flex-row md:p-4">
                    <div className="flex shrink-0 gap-3 sm:w-36 sm:flex-col md:w-40">
                      <div className="relative w-28 shrink-0 sm:w-full">
                        <Image
                          src={urlFoto(ruta)}
                          alt={textos.productos.fotos.foto(i + 1)}
                          width={320}
                          height={320}
                          className="aspect-square w-full rounded-xl border border-linea bg-superficie-2 object-cover"
                        />
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-black/70 px-2 py-0.5 text-xs font-medium text-white">{t.numeroDeFoto(i + 1)}</span>
                        <button
                          type="button"
                          aria-label={t.quitarPieza(i + 1)}
                          onClick={() => quitar(ruta)}
                          className="absolute right-1.5 top-1.5 flex size-7 items-center justify-center rounded-lg border border-linea bg-superficie/95 text-texto shadow-xs hover:bg-superficie-2"
                        >
                          <Icon nombre="x" className="size-4" strokeWidth={2.5} />
                        </button>
                      </div>
                    </div>

                    <div className="flex min-w-0 flex-1 flex-col gap-3">
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)]">
                        <div className="sm:col-span-2 xl:col-span-1">
                          <Campo
                            etiqueta={t.nombrePieza(i + 1)}
                            requerido
                            maxLength={120}
                            value={nombres[ruta] ?? ""}
                            onChange={(ev) => ponerNombre(ruta, ev.target.value)}
                            kori={sugeridos.has(ruta)}
                          />
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <Etiqueta htmlFor={`${id}-cat-${i}`} kori={porKori[ruta]?.categoria !== undefined && categorias[ruta] === porKori[ruta]?.categoria}>
                            {t.categoriaPieza}
                          </Etiqueta>
                          <ListaDesplegable
                            id={`${id}-cat-${i}`}
                            valor={categorias[ruta] ?? ""}
                            alCambiar={(valor) => setCategorias((c) => ({ ...c, [ruta]: valor }))}
                            opciones={[
                              { valor: "", etiqueta: categoria ? t.categoriaDeTodas(categoria) : f.categorias.sinCategoria },
                              ...opcionesDeCategoria(categoriasDelNegocio, categorias[ruta]),
                            ]}
                            placeholder={t.categoriaPieza}
                          />
                        </div>
                        <Campo
                          etiqueta={t.marca}
                          maxLength={60}
                          value={marcas[ruta] ?? ""}
                          onChange={(ev) => setMarcas((m) => ({ ...m, [ruta]: ev.target.value }))}
                          kori={porKori[ruta]?.marca !== undefined && marcas[ruta] === porKori[ruta]?.marca}
                        />
                        {!v && (
                          <Campo
                            etiqueta={t.codigoPropio}
                            maxLength={MAX_SKU}
                            placeholder={f.sku.placeholder}
                            value={skus[ruta] ?? ""}
                            onChange={(ev) => setSkus((k) => ({ ...k, [ruta]: ev.target.value }))}
                          />
                        )}
                      </div>

                      <div className="flex flex-col gap-1.5">
                        <Etiqueta htmlFor={`${id}-desc-${i}`} kori={porKori[ruta]?.descripcion !== undefined && descripciones[ruta] === porKori[ruta]?.descripcion}>
                          {t.descripcion}
                        </Etiqueta>
                        <Textarea
                          id={`${id}-desc-${i}`}
                          rows={2}
                          maxLength={2000}
                          placeholder={t.descripcionPlaceholder}
                          value={descripciones[ruta] ?? ""}
                          onChange={(ev) => setDescripciones((d) => ({ ...d, [ruta]: ev.target.value }))}
                          className="w-full"
                        />
                      </div>

                      {v ? (
                        <div className="flex flex-col gap-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1 rounded-full bg-estado-accion-fondo px-2.5 py-1 text-xs font-semibold text-estado-accion-texto">
                              <span aria-hidden="true">✦</span>
                              {t.variantes.chip(v.filas.length, v.nombres.join(" × "))}
                            </span>
                            <button type="button" onClick={() => unSoloProducto(ruta)} className="rounded-lg px-1 py-1 text-sm font-medium text-primary hover:bg-primary/5">
                              {t.variantes.quitarTodas}
                            </button>
                          </div>
                          <p className="text-sm text-texto-2">{supuestas.has(ruta) ? t.variantes.supuestas : t.variantes.ayuda}</p>
                          <TablaDeVariantes
                            ruta={ruta}
                            filas={v.filas}
                            conCosto={modoCosto !== "junto"}
                            placeholderPrecio={precioComun !== null ? formatearDolares(precioComun).replace("$", "") : ""}
                            placeholderUnidades={cantidadComun || "1"}
                            onCambio={(filas) => ponerFilas(ruta, filas)}
                          />
                        </div>
                      ) : (
                        <div className={`grid gap-3 ${modoCosto !== "junto" ? "grid-cols-1 sm:grid-cols-3" : "grid-cols-2"}`}>
                          <CampoDinero
                            etiqueta={t.precioPieza}
                            placeholder={precioComun !== null ? formatearDolares(precioComun).replace("$", "") : ""}
                            value={precios[ruta] ?? ""}
                            onChange={(ev) => setPrecios((p) => ({ ...p, [ruta]: ev.target.value }))}
                          />
                          <Campo
                            etiqueta={t.unidades}
                            inputMode="numeric"
                            placeholder={cantidadComun || "1"}
                            value={cantidades[ruta] ?? ""}
                            onChange={(ev) => setCantidades((c) => ({ ...c, [ruta]: ev.target.value.replace(/\D/g, "") }))}
                          />
                          {modoCosto !== "junto" && (
                            <CampoDinero etiqueta={t.compra.costoPieza} value={costosPropios[ruta] ?? ""} onChange={(ev) => ponerCosto(ruta, ev.target.value)} />
                          )}
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2">
                        <StatusChip
                          estado={filaLista(ruta) ? "disponible" : "pendiente"}
                          texto={filaLista(ruta) ? t.filaLista : !nombres[ruta]?.trim() ? t.filaFaltaNombre : v ? t.variantes.faltaPrecio(sinPrecioN) : t.filaFaltaPrecio}
                        />
                        {!v && modoCosto === "cada" && piezasDe(ruta)[0]?.propio === null && (
                          <span className="rounded-full bg-estado-aviso-fondo px-3 py-1 text-xs font-semibold text-estado-aviso-texto">{t.sinCosto}</span>
                        )}
                        {costo !== null && (
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${gana !== null && gana < 0 ? "bg-estado-error-fondo text-estado-error-texto" : "bg-estado-ok-fondo text-estado-ok-texto"}`}>
                            {gana === null ? t.costaCada(formatearDolares(costo)) : t.costaYGana(formatearDolares(costo), formatearDolares(gana))}
                          </span>
                        )}
                      </div>
                    </div>
                  </Card>
                </li>
              );
            })}
            {rutas.length < MAXIMO_LOTE && (
              <li>
                <ZonaFotos negocioId={negocioId} rutas={rutas} onCambio={cambiarFotos} maximo={MAXIMO_LOTE} conMiniaturas={false} recortar={false} mosaico />
              </li>
            )}
          </ul>
          {sinCostoPropio > 0 && <p className="rounded-xl bg-estado-aviso-fondo px-3 py-2 text-sm font-medium text-estado-aviso-texto">{t.piezasSinCosto(sinCostoPropio)}</p>}

          <p className="rounded-xl bg-superficie-2 px-4 py-3 text-sm text-texto-2 dark:bg-noche-3">
            <strong className="font-semibold text-texto">{t.despues.titulo}</strong> {t.despues.texto}
          </p>
          <MensajeError>{estado.error}</MensajeError>

          {/* Crear siempre a la vista: dice cuántos van y qué falta */}
          <BarraFormulario className="md:max-w-5xl!">
            {/* Lo que pagaste y lo que ganarás, siempre a la vista; «Costos» abre cómo se pagó */}
            <div id={`${id}-costos`} hidden={!costosAbierto} role="group" aria-label={t.compra.titulo} onKeyDown={(ev) => ev.key === "Escape" && setCostosAbierto(false)} className="absolute bottom-full right-4 mb-2 flex max-h-[70vh] w-[min(36rem,calc(100vw-2rem))] flex-col gap-4 overflow-y-auto rounded-2xl border border-linea bg-superficie p-4 shadow-[0_12px_32px_rgb(10_16_23/0.18)]">
              <EncabezadoTarjeta titulo={t.compra.titulo} ayuda={t.compra.ayuda(rutas.length)} />
              <div className="flex flex-wrap gap-2">
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "no_se"} onChange={() => elegirModo("no_se")} titulo={t.compra.noSe} />
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "junto"} onChange={() => elegirModo("junto")} titulo={t.compra.junto} />
                <OpcionRadio name="pago-visible" form="sin-formulario" checked={modoCosto === "cada"} onChange={() => elegirModo("cada")} titulo={t.compra.cada} />
              </div>
              {modoCosto !== "no_se" && (
                <>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {modoCosto === "junto" ? (
                      <CampoDinero etiqueta={t.compra.productos} name="costo_compra" value={compra.compra ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, compra: ev.target.value }))} />
                    ) : (
                      <p className="self-end pb-3 text-sm text-texto-2">{t.compra.ayudaCada}</p>
                    )}
                    <CampoDinero etiqueta={f.envio} name="costo_envio" value={compra.envio ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, envio: ev.target.value }))} />
                    <CampoDinero etiqueta={f.importacion} name="costo_importacion" value={compra.importacion ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, importacion: ev.target.value }))} />
                    <CampoDinero etiqueta={f.otro} name="costo_otro" value={compra.otro ?? ""} onChange={(ev) => setCompra((c) => ({ ...c, otro: ev.target.value }))} />
                  </div>
                  {hayCosto && (
                    <>
                      <fieldset className="flex flex-col gap-2">
                        <legend className="mb-1 text-sm font-medium">{t.compra.repartir}</legend>
                        <div className="flex flex-wrap gap-2">
                          <OpcionRadio name="reparto-visible" form="sin-formulario" checked={reparto === "unidades"} onChange={() => setReparto("unidades")} titulo={t.compra.porUnidades} />
                          <OpcionRadio name="reparto-visible" form="sin-formulario" checked={reparto === "valor"} onChange={() => setReparto("valor")} titulo={t.compra.porValor} />
                        </div>
                        <p className="text-sm text-texto-2">{reparto === "unidades" ? t.compra.ayudaUnidades : t.compra.ayudaValor}</p>
                      </fieldset>
                      <LugarDeCompra cuentas={cuentas} tarjetas={tarjetas} />
                    </>
                  )}
                </>
              )}
              <BotonKora type="button" variante="secundario" onClick={() => setCostosAbierto(false)} className="self-end">
                {t.barra.cerrarCostos}
              </BotonKora>
            </div>
            <div className="min-w-0 flex-1">
              <p role="status" className="truncate text-sm font-medium">
                {t.barra.resumen(rutas.length, listosN)}
              </p>
              {!listo && (
                <p className="truncate text-sm text-texto-2" aria-live="polite">
                  {sinNombre > 0 ? t.nombresFaltan(sinNombre) : t.errorSinPrecio}
                </p>
              )}
            </div>
            {hayCosto ? (
              <div aria-live="polite" className={`kori-vidrio kori-vidrio-fijo kori-brillo-${brillo} flex items-center gap-4 rounded-xl px-3.5 py-1.5 max-md:w-full`}>
                <div className="flex flex-col leading-tight">
                  <span className="text-xs text-texto-2">{t.barra.pagaste}</span>
                  <strong className="text-base tabular-nums">{formatearDolares(pagado)}</strong>
                </div>
                {ganancia !== null && (
                  <>
                    <div className="flex flex-col leading-tight">
                      <span className="text-xs text-texto-2">{ganancia < 0 ? t.barra.perderias : t.barra.ganaras}</span>
                      <strong className={`text-base tabular-nums ${ganancia < 0 ? "text-error" : ""}`}>{formatearDolares(Math.abs(ganancia))}</strong>
                    </div>
                    {lecturaLote && (lecturaLote.tipo === "bien" || lecturaLote.tipo === "poco") && (
                      <span className="rounded-full bg-superficie-2 px-2 py-0.5 text-xs font-semibold tabular-nums">{t.barra.margen(lecturaLote.margen)}</span>
                    )}
                  </>
                )}
              </div>
            ) : (
              <p className="max-md:w-full text-sm text-texto-2">{t.barra.sinCosto}</p>
            )}
            <BotonKora type="button" variante="secundario" aria-expanded={costosAbierto} aria-controls={`${id}-costos`} onClick={() => setCostosAbierto((a) => !a)}>
              {t.barra.costos}
              <Icon nombre="flecha" className={`size-4 transition-transform ${costosAbierto ? "rotate-180" : ""}`} />
            </BotonKora>
            <EnlaceKora href="/productos" variante="secundario" className="max-sm:hidden">
              {textos.productos.editar.cancelar}
            </EnlaceKora>
            <BotonKora type="submit" disabled={pendiente || !listo}>
              <Icon nombre="check" className="size-4" />
              {pendiente ? t.creando : t.crear(piezas.length)}
            </BotonKora>
          </BarraFormulario>
        </>
      )}
    </form>
  );
}
