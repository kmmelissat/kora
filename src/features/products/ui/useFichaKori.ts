"use client";

import { useEffect, useRef, useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { categoriaPorTexto } from "@/features/catalog/rubros";
import { asignarFotosAVersiones, sugerirFicha, type FichaSugerida } from "../actions/nuevo";
import { estadoVacio, opcionNueva, repartirFotosPorValor, type EstadoEditor } from "../editorVariantes";
import { leerDetalles, type Detalle } from "../infoExtra";
import type { EstadoKori } from "./CartelKori";

type CampoKori = Extract<keyof FichaSugerida, "nombre" | "categoria" | "marca" | "descripcion">;
const ORDEN_KORI: CampoKori[] = [
  "nombre",
  "categoria",
  "marca",
  "descripcion",
];
/** Lo que Kora llenó fuera de los cuatro campos de texto, para poder deshacerlo */
const SIN_EXTRAS = { variantes: false, detalles: false, condicion: false, seo: false, estado: false };

/** Lo que tarda Kora en "escribir" cada campo, para que se sienta que va llenando uno por uno */
const PAUSA_MS = 380;

type Valores = Record<string, string>;

/**
 * La parte de la ficha que Kora puede llenar (nombre, categoría, marca, descripción, condición y detalles) vive aquí:
 * Kora lee la primera foto y llena lo que está vacío. También abre y cierra los bloques opcionales.
 */
export function useFichaKori({
  fotoInicial,
  v,
  variantesIniciales,
  editor,
  setEditor,
  setTipo,
  setRutas,
  seo,
}: {
  fotoInicial: string | null;
  v: Valores;
  variantesIniciales: object | null;
  editor: EstadoEditor;
  setEditor: Dispatch<SetStateAction<EstadoEditor>>;
  setTipo: (tipo: "simple" | "variantes") => void;
  setRutas: (rutas: string[]) => void;
  /** Cómo aparece en Google: vive en el formulario porque la tarjeta de Google lo edita */
  seo: { titulo: string; descripcion: string; ponerTitulo: (s: string) => void; ponerDescripcion: (s: string) => void };
}) {
  const [nombre, setNombre] = useState(v.nombre ?? "");
  const [categoria, setCategoria] = useState(v.categoria ?? "");
  const [marca, setMarca] = useState(v.marca ?? "");
  const [descripcion, setDescripcion] = useState(v.descripcion ?? "");
  const [condicion, setCondicion] = useState<"nuevo" | "usado">(v.condicion === "usado" ? "usado" : "nuevo");
  const [estadoDetalle, setEstadoDetalle] = useState(v.estado_detalle ?? "");
  // Lo que le da confianza a quien compra: detalles en lista y, si es usado, cómo está
  const [detalles, setDetalles] = useState<Detalle[]>(() => leerDetalles(v.detalles));

  // Cuáles bloques opcionales están abiertos (los que Kora llena se abren solos, para que se vea qué revisar)
  // Al editar (o repetir un producto) los bloques que ya tienen datos arrancan abiertos
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>(() => {
    const hay = (k: string) => Boolean(v[k]?.trim());
    return {
      costos: hay("precio_anterior") || hay("envio") || hay("importacion") || hay("mano_obra") || hay("otro"),
      masInfo: hay("marca") || v.condicion === "usado" || hay("estado_detalle") || leerDetalles(v.detalles).length > 0,
    };
  });
  // Lo que Kora llenó además de los campos de texto, para poder deshacerlo
  const [extrasKori, setExtrasKori] = useState(SIN_EXTRAS);

  // Kora: lo que llenó, qué está haciendo y cuál foto ya leyó
  const [deKori, setDeKori] = useState<Set<CampoKori>>(new Set());
  const [estadoKori, setEstadoKori] = useState<EstadoKori>("quieto");
  // Lo que Kora no pudo ver en la foto (la marca, la categoría, talla o material), para decirlo en vez de inventarlo
  const [noVisto, setNoVisto] = useState<("marca" | "categoria" | "detalles")[]>([]);
  // Kora supuso los modelos (por la forma del aparato): se dice para que se revisen
  const [modelosSupuestos, setModelosSupuestos] = useState(false);
  const [escribiendo, setEscribiendo] = useState<Set<CampoKori>>(new Set());
  const [, empezarLectura] = useTransition();
  // Al editar, la foto que ya tiene no se vuelve a leer: Kora solo mira las que se agregan
  const leida = useRef<string | null>(fotoInicial);
  // Las fotos que Kora puso en cada versión, para quitarlas si se deshace su propuesta
  const fotosPuestas = useRef<string[]>([]);
  // La foto que Kori ofrece leer (todavía no se leyó)
  const porLeer = useRef<{ ruta: string; todas: readonly string[] } | null>(null);
  const temporizadores = useRef<number[]>([]);
  useEffect(() => () => temporizadores.current.forEach(clearTimeout), []);

  const setters: Record<CampoKori, (s: string) => void> = {
    nombre: setNombre,
    categoria: setCategoria,
    marca: setMarca,
    descripcion: setDescripcion,
  };
  const actuales: Record<CampoKori, string> = {
    nombre,
    categoria,
    marca,
    descripcion,
  };

  // Kora no pisa lo que escribió la persona: solo llena campos vacíos o los que él mismo había llenado.
  function aplicar(visto: FichaSugerida) {
    // Lo que Kora vio se pasa a la categoría del catálogo que más se parece; si no dice nada, queda vacío
    const f = { ...visto, categoria: categoriaPorTexto(visto.categoria)?.nombre ?? null };
    setNoVisto([
      ...(f.marca ? [] : (["marca"] as const)),
      ...(f.categoria ? [] : (["categoria"] as const)),
      ...(visto.detalles.length ? [] : (["detalles"] as const)),
    ]);
    const llenar = ORDEN_KORI.filter(
      (c) => f[c] && (!actuales[c].trim() || deKori.has(c)),
    );
    setEscribiendo(new Set(llenar));
    llenar.forEach((campo, i) => {
      temporizadores.current.push(
        window.setTimeout(
          () => {
            setters[campo](f[campo] as string);
            setDeKori((d) => new Set(d).add(campo));
            setEscribiendo((s) => {
              const n = new Set(s);
              n.delete(campo);
              return n;
            });
            if (i === llenar.length - 1) setEstadoKori("listo");
          },
          PAUSA_MS * (i + 1),
        ),
      );
    });
    if (!llenar.length) setEstadoKori("listo");

    // Lo demás que vio: condición, detalles y, si hay varias versiones, las variantes. Nunca pisa lo que ya puso la persona.
    const extras = { ...SIN_EXTRAS };
    const condicionFinal = visto.condicion && (condicion === "nuevo" || extrasKori.condicion) ? visto.condicion : condicion;
    if (visto.condicion && (condicion === "nuevo" || extrasKori.condicion)) {
      setCondicion(visto.condicion);
      extras.condicion = visto.condicion === "usado";
    }
    if (visto.detalles.length && (!detalles.length || extrasKori.detalles)) {
      setDetalles(visto.detalles);
      extras.detalles = true;
    }
    // Las arma si todavía no hay valores escritos (esté en la pestaña que esté) o si las había puesto él mismo
    const sinValores = editor.opciones.every((o) => !o.valores.length);
    if (visto.opciones.length && !variantesIniciales && (sinValores || extrasKori.variantes)) {
      setEditor((ed) => ({ ...ed, opciones: visto.opciones.map((o) => opcionNueva(o.nombre, o.valores)) }));
      setTipo("variantes");
      extras.variantes = true;
    }
    // El estado solo se pide si es usado; lo que la persona ya escribió no se pisa
    if (visto.estadoDetalle && condicionFinal === "usado" && (!estadoDetalle.trim() || extrasKori.estado)) {
      setEstadoDetalle(visto.estadoDetalle);
      extras.estado = true;
    }
    // Cómo aparece en Google: cada texto por separado, solo si está vacío o lo había puesto Kora
    if (visto.seoTitulo && (!seo.titulo.trim() || extrasKori.seo)) {
      seo.ponerTitulo(visto.seoTitulo);
      extras.seo = true;
    }
    if (visto.seoDescripcion && (!seo.descripcion.trim() || extrasKori.seo)) {
      seo.ponerDescripcion(visto.seoDescripcion);
      extras.seo = true;
    }
    setExtrasKori(extras);
    setModelosSupuestos(extras.variantes && visto.opciones.some((o) => o.sugerida));

    // Todo lo que Kora llenó se abre: así se ve de una vez qué hay que revisar
    const llenoMasInfo = Boolean(f.marca && (!marca.trim() || deKori.has("marca"))) || extras.detalles || extras.condicion || extras.estado;
    setAbiertos((a) => ({ ...a, ...(extras.variantes ? { variantes: true } : {}), ...(llenoMasInfo ? { masInfo: true } : {}) }));
    // Si armó variantes, las versiones de la primera opción (por ejemplo los colores) para repartirles las fotos
    return extras.variantes && visto.opciones[0] ? { versiones: visto.opciones[0].valores } : null;
  }

  // La lectura no arranca sola: con una foto nueva, Kori ofrece llenar la ficha y la persona decide («Llenar con Kori»).
  function leerFoto(ruta: string, todas: readonly string[] = [ruta]) {
    leida.current = ruta;
    porLeer.current = null;
    // Sin internet no hay a quién preguntarle: se dice, en vez de dejar a Kori "leyendo" para siempre
    if (!navigator.onLine) {
      setEstadoKori("sin_red");
      return;
    }
    setEstadoKori("leyendo");
    setNoVisto([]);
    setEscribiendo(new Set(ORDEN_KORI.filter((c) => !actuales[c].trim())));
    empezarLectura(async () => {
      const r = await sugerirFicha(ruta);
      if ("ficha" in r) {
        const armo = aplicar(r.ficha);
        // Varias fotos y varias versiones: Kora dice cuál foto es de cuál. Solo llena las versiones que no tienen fotos.
        if (armo && todas.length >= 2) {
          const a = await asignarFotosAVersiones([...todas], armo.versiones);
          if ("asignaciones" in a && a.asignaciones.some((x) => x.valor)) {
            fotosPuestas.current = a.asignaciones.filter((x) => x.valor).map((x) => x.ruta);
            setEditor((ed) => repartirFotosPorValor(ed, a.asignaciones).estado);
          }
        }
      } else {
        setEscribiendo(new Set());
        setEstadoKori(r.error === "sin_ia" ? "sin_ia" : "borrosa");
      }
    });
  }

  /** Solo lee la foto principal si es una foto nueva: reordenar o quitar fotos que ya estaban no vuelve a llenar la ficha. */
  function cambiarFotos(nuevas: string[], anteriores: readonly string[] = []) {
    setRutas(nuevas);
    // Si se quitó la foto que Kori ya había visto u ofrecido, vuelve a ser "nueva": al ponerla otra vez, se ofrece otra vez
    if (leida.current && !nuevas.includes(leida.current)) {
      leida.current = null;
      porLeer.current = null;
      setEstadoKori((e) => (e === "ofrece" ? "quieto" : e));
    }
    // Mientras Kori espera el permiso, lleva siempre las fotos de ahora
    if (porLeer.current && nuevas.length) porLeer.current = { ruta: nuevas[0], todas: nuevas };
    if (nuevas[0] && nuevas[0] !== leida.current && !anteriores.includes(nuevas[0])) {
      leida.current = nuevas[0];
      porLeer.current = { ruta: nuevas[0], todas: nuevas };
      // Si Kori está leyendo o ya propuso algo, no se le pisa ese aviso
      setEstadoKori((e) => (e === "leyendo" || e === "listo" ? e : "ofrece"));
    } else if (!nuevas.length) {
      porLeer.current = null;
      setEstadoKori((e) => (e === "ofrece" ? "quieto" : e));
    }
  }

  /** «Llenar con Kori»: lee la foto que está esperando, con todas las fotos de ahora para repartirlas entre versiones. */
  function leerAhora() {
    const p = porLeer.current;
    if (p) leerFoto(p.ruta, p.todas);
  }


  const editar = (campo: CampoKori) => (valor: string) => {
    setters[campo](valor);
    if (deKori.has(campo))
      setDeKori((d) => {
        const n = new Set(d);
        n.delete(campo);
        return n;
      });
  };

  function deshacerKori() {
    temporizadores.current.forEach(clearTimeout);
    deKori.forEach((c) => setters[c](""));
    setDeKori(new Set());
    if (extrasKori.condicion) setCondicion("nuevo");
    if (extrasKori.detalles) setDetalles([]);
    if (fotosPuestas.current.length) {
      const puestas = new Set(fotosPuestas.current);
      setEditor((ed) => ({ ...ed, filas: Object.fromEntries(Object.entries(ed.filas).map(([k, f]) => [k, { ...f, fotos: f.fotos.filter((x) => !puestas.has(x)) }])) }));
      fotosPuestas.current = [];
    }
    if (extrasKori.estado) setEstadoDetalle("");
    if (extrasKori.seo) {
      seo.ponerTitulo("");
      seo.ponerDescripcion("");
    }
    if (extrasKori.variantes) {
      setTipo("simple");
      setEditor((ed) => ({ ...ed, opciones: estadoVacio().opciones }));
    }
    setExtrasKori(SIN_EXTRAS);
    setModelosSupuestos(false);
    setEscribiendo(new Set());
    setNoVisto([]);
    setEstadoKori("quieto");
  }

  /** La persona da por buena la propuesta: queda lo escrito, pero ya no se marca como de Kori. */
  function aceptarKori() {
    setDeKori(new Set());
    setExtrasKori(SIN_EXTRAS);
    setModelosSupuestos(false);
    setNoVisto([]);
    setEstadoKori("quieto");
  }

  /** «Llenarlo yo»: se cierra el cartel y lo que ya estaba escrito se queda. */
  const cerrarCartel = () => setEstadoKori("quieto");

  const brillo = (c: CampoKori) => escribiendo.has(c);
  const hayKori = deKori.size > 0 || Object.values(extrasKori).some(Boolean);

  // Los bloques opcionales vienen cerrados; la persona los abre. Si tienen un error, o Kora llenó algo ahí, se abren solos.
  const estaAbierto = (id: string, defecto = false, forzar = false) => forzar || (abiertos[id] ?? defecto);
  const alternar = (id: string, defecto = false, forzar = false) => setAbiertos((a) => ({ ...a, [id]: !estaAbierto(id, defecto, forzar) }));

  return {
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
  };
}
