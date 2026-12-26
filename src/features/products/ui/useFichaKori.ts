"use client";

import { useEffect, useRef, useState, useTransition, type Dispatch, type SetStateAction } from "react";
import { categoriaPorTexto } from "@/features/catalog/rubros";
import { sugerirFicha, type FichaSugerida } from "../actions/nuevo";
import { estadoVacio, opcionNueva, type EstadoEditor } from "../editorVariantes";
import { leerDetalles, type Detalle } from "../infoExtra";
import type { EstadoKori } from "./CartelKori";

type CampoKori = Extract<keyof FichaSugerida, "nombre" | "categoria" | "marca" | "descripcion">;
const ORDEN_KORI: CampoKori[] = [
  "nombre",
  "categoria",
  "marca",
  "descripcion",
];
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
}: {
  fotoInicial: string | null;
  v: Valores;
  variantesIniciales: object | null;
  editor: EstadoEditor;
  setEditor: Dispatch<SetStateAction<EstadoEditor>>;
  setTipo: (tipo: "simple" | "variantes") => void;
  setRutas: (rutas: string[]) => void;
}) {
  const [nombre, setNombre] = useState(v.nombre ?? "");
  const [categoria, setCategoria] = useState(v.categoria ?? "");
  const [marca, setMarca] = useState(v.marca ?? "");
  const [descripcion, setDescripcion] = useState(v.descripcion ?? "");
  const [condicion, setCondicion] = useState<"nuevo" | "usado">(v.condicion === "usado" ? "usado" : "nuevo");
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
  const [extrasKori, setExtrasKori] = useState({ variantes: false, detalles: false, condicion: false });

  // Kora: lo que llenó, qué está haciendo y cuál foto ya leyó
  const [deKori, setDeKori] = useState<Set<CampoKori>>(new Set());
  const [estadoKori, setEstadoKori] = useState<EstadoKori>("quieto");
  const [escribiendo, setEscribiendo] = useState<Set<CampoKori>>(new Set());
  const [, empezarLectura] = useTransition();
  // Al editar, la foto que ya tiene no se vuelve a leer: Kora solo mira las que se agregan
  const leida = useRef<string | null>(fotoInicial);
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
    const extras = { variantes: false, detalles: false, condicion: false };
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
    setExtrasKori(extras);

    // Todo lo que Kora llenó se abre: así se ve de una vez qué hay que revisar
    const llenoMasInfo = Boolean(f.marca && (!marca.trim() || deKori.has("marca"))) || extras.detalles || extras.condicion;
    setAbiertos((a) => ({ ...a, ...(extras.variantes ? { variantes: true } : {}), ...(llenoMasInfo ? { masInfo: true } : {}) }));
  }

  // Apenas hay una foto nueva arranca solo: un solo gesto, sin botón de "analizar".
  function leerFoto(ruta: string) {
    leida.current = ruta;
    setEstadoKori("leyendo");
    setEscribiendo(new Set(ORDEN_KORI.filter((c) => !actuales[c].trim())));
    empezarLectura(async () => {
      const r = await sugerirFicha(ruta);
      if ("ficha" in r) aplicar(r.ficha);
      else {
        setEscribiendo(new Set());
        setEstadoKori(r.error === "sin_ia" ? "sin_ia" : "borrosa");
      }
    });
  }

  /** Solo lee la foto principal si es una foto nueva: reordenar o quitar fotos que ya estaban no vuelve a llenar la ficha. */
  function cambiarFotos(nuevas: string[], anteriores: readonly string[] = []) {
    setRutas(nuevas);
    if (nuevas[0] && nuevas[0] !== leida.current && !anteriores.includes(nuevas[0])) leerFoto(nuevas[0]);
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
    if (extrasKori.variantes) {
      setTipo("simple");
      setEditor((ed) => ({ ...ed, opciones: estadoVacio().opciones }));
    }
    setExtrasKori({ variantes: false, detalles: false, condicion: false });
    setEscribiendo(new Set());
    setEstadoKori("quieto");
  }

  const brillo = (c: CampoKori) => escribiendo.has(c);
  const hayKori = deKori.size > 0 || extrasKori.variantes || extrasKori.detalles || extrasKori.condicion;

  // Los bloques opcionales vienen cerrados; la persona los abre. Si tienen un error, o Kora llenó algo ahí, se abren solos.
  const estaAbierto = (id: string, defecto = false, forzar = false) => forzar || (abiertos[id] ?? defecto);
  const alternar = (id: string, defecto = false, forzar = false) => setAbiertos((a) => ({ ...a, [id]: !estaAbierto(id, defecto, forzar) }));

  return {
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
  };
}
