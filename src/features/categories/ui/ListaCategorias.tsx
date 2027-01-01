"use client";

import { useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/Button";
import { useConfirmar, useElegir } from "@/components/ui/Confirmar";
import { Icon } from "@/components/ui/Icon";
import { SeccionTarjeta } from "@/components/ui/SeccionTarjeta";
import { useToast } from "@/components/ui/Toast";
import { Ventana } from "@/components/ui/Ventana";
import { CAMPO } from "@/components/ui/camposKora";
import { textos } from "@/lib/textos";
import {
  borrarCategoriaAction,
  crearCategoriaAction,
  empezarConRubroAction,
  guardarCategoriaAction,
  ordenarCategoriasAction,
  type Respuesta,
} from "../actions/categorias";
import { ARRANQUE, OPCIONES_RUBRO } from "../arranque";
import { MAX_NOMBRE_CATEGORIA } from "../nombres";

const t = textos.categorias;

export type FilaCategoria = { id: string; nombre: string; explorar: string | null; revisada: boolean; productos: number };

/** Corre una acción del servidor y avisa el resultado; devuelve si salió bien. */
function useAccion() {
  const { avisar } = useToast();
  const [pendiente, empezar] = useTransition();
  const correr = (accion: () => Promise<Respuesta>, listo?: string, despues?: () => void) =>
    empezar(async () => {
      const r = await accion();
      if (r.ok) {
        if (listo) avisar(listo, { tipo: "exito" });
        despues?.();
      } else avisar(r.error, { tipo: "error" });
    });
  return { pendiente, correr };
}

export function ListaCategorias({ filas, rubro }: { filas: FilaCategoria[]; rubro: string | null }) {
  if (!filas.length) return <Arranque rubroInicial={rubro} />;
  return <Lista filas={filas} />;
}

function Lista({ filas }: { filas: FilaCategoria[] }) {
  const { pendiente, correr } = useAccion();
  const confirmar = useConfirmar();
  const elegir = useElegir();
  const ventana = useRef<HTMLDialogElement>(null);
  // Qué se está editando: una categoría, o null si es una nueva
  const [editando, setEditando] = useState<FilaCategoria | null>(null);

  const abrir = (fila: FilaCategoria | null) => {
    setEditando(fila);
    ventana.current?.showModal();
  };

  function mover(i: number, paso: -1 | 1) {
    const ids = filas.map((f) => f.id);
    [ids[i], ids[i + paso]] = [ids[i + paso], ids[i]];
    correr(() => ordenarCategoriasAction(ids));
  }

  async function borrar(fila: FilaCategoria) {
    let destino: string | null = null;
    if (fila.productos === 0) {
      const si = await confirmar({ titulo: t.borrarTitulo(fila.nombre), texto: t.borrarSinProductos, confirmar: t.borrarAccion, peligro: true });
      if (!si) return;
    } else {
      // Con productos se pregunta a dónde van: a otra categoría o a ninguna
      const otras = filas.filter((f) => f.id !== fila.id);
      const eleccion = await elegir({
        titulo: t.borrarTitulo(fila.nombre),
        texto: t.borrarConProductos(fila.productos),
        confirmar: t.borrarAccion,
        peligro: true,
        // La primera viene marcada: lo seguro es dejarlos sin categoría, no pasarlos a otra sin querer
        opciones: [{ valor: "", etiqueta: t.dejarSinCategoria }, ...otras.map((f) => ({ valor: f.id, etiqueta: t.juntarCon(f.nombre) }))],
      });
      if (eleccion === null) return;
      destino = eleccion || null;
    }
    correr(() => borrarCategoriaAction(fila.id, destino), t.avisoBorrada);
  }

  return (
    <>
      <SeccionTarjeta
        titulo={t.tusCategorias}
        ayuda={t.ayuda}
        derecha={
          <Button tamano="chico" icono="mas" onClick={() => abrir(null)}>
            {t.nueva}
          </Button>
        }
      >
        <ul className="-mx-2 flex flex-col divide-y divide-linea">
          {filas.map((f, i) => (
            <li key={f.id} className="flex items-center gap-3 px-2 py-3">
              <div className="flex shrink-0 flex-col">
                <BotonFila etiqueta={t.subir(f.nombre)} icono="atras" girar="rotate-90" desactivado={i === 0 || pendiente} onClick={() => mover(i, -1)} />
                <BotonFila etiqueta={t.bajar(f.nombre)} icono="atras" girar="-rotate-90" desactivado={i === filas.length - 1 || pendiente} onClick={() => mover(i, 1)} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium">{f.nombre}</p>
                <p className="truncate text-sm text-texto-2">{f.productos ? t.productos(f.productos) : t.sinProductos}</p>
              </div>
              <BotonFila etiqueta={t.editar(f.nombre)} icono="editar" onClick={() => abrir(f)} />
              <BotonFila etiqueta={t.borrar(f.nombre)} icono="x" onClick={() => borrar(f)} />
            </li>
          ))}
        </ul>
      </SeccionTarjeta>
      <VentanaCategoria ref={ventana} fila={editando} />
    </>
  );
}

function BotonFila({
  etiqueta,
  icono,
  onClick,
  desactivado,
  girar = "",
}: {
  etiqueta: string;
  icono: "atras" | "editar" | "x";
  onClick: () => void;
  desactivado?: boolean;
  girar?: string;
}) {
  return (
    <button
      type="button"
      aria-label={etiqueta}
      title={etiqueta}
      disabled={desactivado}
      onClick={onClick}
      className="grid size-10 shrink-0 place-items-center rounded-lg text-texto-2 sm:size-8 transition-colors hover:bg-superficie-2 hover:text-texto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-30 disabled:hover:bg-transparent"
    >
      <Icon nombre={icono} className={`size-4 ${girar}`} />
    </button>
  );
}

function VentanaCategoria({ ref, fila }: { ref: React.RefObject<HTMLDialogElement | null>; fila: FilaCategoria | null }) {
  // La clave reinicia el formulario cada vez que se abre con otra categoría
  return (
    <Ventana ref={ref} titulo={fila ? t.editarTitulo : t.crearTitulo}>
      <FormularioCategoria key={fila?.id ?? "nueva"} fila={fila} />
    </Ventana>
  );
}

function FormularioCategoria({ fila }: { fila: FilaCategoria | null }) {
  const { pendiente, correr } = useAccion();
  const [nombre, setNombre] = useState(fila?.nombre ?? "");

  function guardar(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    // Se toma ahora: después de esperar al servidor, el evento ya no conoce su elemento
    const ventana = e.currentTarget.closest("dialog");
    const cerrar = () => ventana?.close();
    if (!fila) correr(() => crearCategoriaAction(nombre), t.avisoCreada(nombre.trim()), cerrar);
    else correr(() => guardarCategoriaAction(fila.id, nombre), t.avisoGuardada, cerrar);
  }

  return (
    <form onSubmit={guardar} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        {t.nombre}
        <input
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          maxLength={MAX_NOMBRE_CATEGORIA}
          placeholder={t.nombrePlaceholder}
          autoComplete="off"
          autoFocus
          className={CAMPO}
        />
      </label>
      <div className="flex justify-end gap-2">
        <Button type="submit" cargando={pendiente} disabled={!nombre.trim()}>
          {fila ? t.guardar : t.crear}
        </Button>
      </div>
    </form>
  );
}

/** La primera vez, sin categorías: elegir qué vende y quedarse con unas de arranque (o empezar en blanco) */
function Arranque({ rubroInicial }: { rubroInicial: string | null }) {
  const { pendiente, correr } = useAccion();
  const ventana = useRef<HTMLDialogElement>(null);
  const [rubro, setRubro] = useState<string>(OPCIONES_RUBRO.some((r) => r.id === rubroInicial) ? rubroInicial! : "");
  const [quitadas, setQuitadas] = useState<Set<string>>(new Set());
  const propuestas = rubro ? (ARRANQUE[rubro as keyof typeof ARRANQUE] ?? []) : [];
  const elegidas = propuestas.filter((n) => !quitadas.has(n));

  return (
    <>
      <SeccionTarjeta titulo={t.vacioTitulo} ayuda={t.vacioTexto}>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium">{t.queVendes}</span>
          <div className="flex flex-wrap gap-2">
            {OPCIONES_RUBRO.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={rubro === r.id}
                onClick={() => {
                  setRubro(r.id);
                  setQuitadas(new Set());
                }}
                className={`inline-flex h-9 items-center rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${rubro === r.id ? "border-primary bg-primary/10 text-primary" : "border-linea bg-superficie text-texto hover:bg-superficie-2"}`}
              >
                {r.nombre}
              </button>
            ))}
          </div>
        </div>
        {propuestas.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-sm font-medium">{t.paraEmpezar}</span>
            <p className="text-sm text-texto-2">{t.paraEmpezarAyuda}</p>
            <div className="flex flex-wrap gap-2">
              {propuestas.map((n) => {
                const fuera = quitadas.has(n);
                return (
                  <button
                    key={n}
                    type="button"
                    aria-pressed={!fuera}
                    onClick={() => setQuitadas((q) => (fuera ? new Set([...q].filter((x) => x !== n)) : new Set(q).add(n)))}
                    className={`inline-flex h-9 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${fuera ? "border-dashed border-linea text-texto-2 line-through" : "border-linea bg-superficie-2 text-texto"}`}
                  >
                    {n}
                    <Icon nombre={fuera ? "mas" : "x"} className="size-3.5 text-texto-2" />
                  </button>
                );
              })}
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          {rubro && (
            <Button cargando={pendiente} disabled={!elegidas.length} onClick={() => correr(() => empezarConRubroAction(rubro, elegidas))}>
              {t.crearElegidas(elegidas.length)}
            </Button>
          )}
          <Button variante="texto" className="-ml-2" onClick={() => ventana.current?.showModal()}>
            {t.empezarVacio}
          </Button>
        </div>
      </SeccionTarjeta>
      <VentanaCategoria ref={ventana} fila={null} />
    </>
  );
}
