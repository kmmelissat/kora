"use client";

import type { Route } from "next";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ComponentProps,
  type ReactNode,
} from "react";
import { HighlightItem } from "@animate-ui/react/primitives/effects/highlight";
import { motion } from "motion/react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";

/** El menú lateral del panel: abierto, recogido a íconos o, en el celular, un cajón. Sin librerías: solo estado y clases. */

type Contexto = {
  /** Si en escritorio está abierto (no recogido) */
  abierto: boolean;
  /** Cómo estaba al cargar la página, que es como lo dibujó el servidor */
  abiertoAlInicio: boolean;
  esCelular: boolean;
  cajonAbierto: boolean;
  setCajonAbierto: (abierto: boolean) => void;
  alternar: () => void;
};

const MenuContexto = createContext<Contexto | null>(null);

export function useMenu() {
  const c = useContext(MenuContexto);
  if (!c) throw new Error("useMenu va dentro de ProveedorMenu");
  return c;
}

const CONSULTA_CELULAR = "(max-width: 767px)";
const suscribirCelular = (avisar: () => void) => {
  const mql = window.matchMedia(CONSULTA_CELULAR);
  mql.addEventListener("change", avisar);
  return () => mql.removeEventListener("change", avisar);
};
const useEsCelular = () => useSyncExternalStore(suscribirCelular, () => window.matchMedia(CONSULTA_CELULAR).matches, () => false);

/** `abierto` y `alCambiar` los manda quien guarda el estado (la carcasa lo recuerda en el dispositivo). ⌘B / Ctrl+B lo alterna. */
export function ProveedorMenu({
  abierto,
  alCambiar,
  className,
  children,
  ...props
}: ComponentProps<"div"> & { abierto: boolean; alCambiar: (abierto: boolean) => void }) {
  const esCelular = useEsCelular();
  const [cajonAbierto, setCajonAbierto] = useState(false);
  const [abiertoAlInicio] = useState(abierto);

  const alternar = useCallback(() => (esCelular ? setCajonAbierto((a) => !a) : alCambiar(!abierto)), [esCelular, abierto, alCambiar]);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "b" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        alternar();
      }
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [alternar]);

  const valor = useMemo(
    () => ({ abierto, abiertoAlInicio, esCelular, cajonAbierto, setCajonAbierto, alternar }),
    [abierto, abiertoAlInicio, esCelular, cajonAbierto, alternar],
  );

  return (
    <MenuContexto.Provider value={valor}>
      <div className={cn("group/menu flex min-h-svh w-full", className)} {...props}>
        {children}
      </div>
    </MenuContexto.Provider>
  );
}

const sinCambios = () => () => {};

/**
 * La barra llega por Suspense y puede hidratar después de que el proveedor ya leyó que estaba recogida. Mientras
 * hidrata se le da el estado del servidor y justo después el de verdad.
 */
export function MenuAlHidratar({ children }: { children: ReactNode }) {
  const contexto = useMenu();
  const hidratada = useSyncExternalStore(sinCambios, () => true, () => false);
  return <MenuContexto.Provider value={hidratada ? contexto : { ...contexto, abierto: contexto.abiertoAlInicio }}>{children}</MenuContexto.Provider>;
}

/** El cajón del celular: se cierra con Escape o tocando afuera, y devuelve el foco al botón que lo abrió. */
function Cajon({ children }: { children: ReactNode }) {
  const { cajonAbierto, setCajonAbierto } = useMenu();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!cajonAbierto) return;
    const previo = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    ref.current?.focus();
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setCajonAbierto(false);
    document.addEventListener("keydown", tecla);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.body.style.overflow = overflow;
      previo?.focus();
    };
  }, [cajonAbierto, setCajonAbierto]);

  if (!cajonAbierto) return null;
  return (
    <div className="fixed inset-0 z-50">
      <div aria-hidden="true" onClick={() => setCajonAbierto(false)} className="absolute inset-0 bg-black/40" />
      <aside
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Menú"
        data-menu-celular=""
        className="dark absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col text-foreground outline-none motion-safe:animate-lateral"
      >
        {children}
      </aside>
    </div>
  );
}

/** El contenedor: reserva el ancho en la página y dibuja el menú fijo encima. En el celular, el cajón. */
export function MenuLateral({ children }: { children: ReactNode }) {
  const { abierto, esCelular } = useMenu();
  if (esCelular) return <Cajon>{children}</Cajon>;
  const ancho = abierto ? "w-(--menu-ancho)" : "w-(--menu-ancho-recogido)";
  return (
    <div className="peer hidden md:block" data-state={abierto ? "expanded" : "collapsed"}>
      <div aria-hidden="true" className={cn("relative bg-transparent transition-[width] duration-[280ms] ease-[cubic-bezier(0.77,0,0.175,1)]", ancho)} />
      <div className={cn("fixed inset-y-0 left-0 z-10 hidden h-svh py-[16px] text-foreground transition-[width] duration-[280ms] ease-[cubic-bezier(0.77,0,0.175,1)] md:flex", ancho)}>
        <div className="flex h-full w-full flex-col">{children}</div>
      </div>
    </div>
  );
}

// La app usa 14 px de base: las medidas del diseño van en px para que no se encojan.
export const PILDORA =
  "flex h-[38px] w-full items-center gap-[10px] overflow-hidden rounded-lg pr-[12px] pl-[13px] text-left text-[13px] leading-[18px] font-medium text-tinta-12 outline-hidden transition-colors hover:text-tinta-12 focus-visible:ring-2 focus-visible:ring-ring dark:text-tinta-5 dark:hover:text-tinta-2 data-[active=true]:bg-white/10 data-[active=true]:font-semibold data-[active=true]:text-white data-[active=true]:hover:text-white [&>svg]:size-[18px] [&>svg]:shrink-0";

/**
 * Una sección del menú. Con el menú recogido, al pasar o enfocar sale su nombre al lado: va fuera de la barra
 * (en el cuerpo) porque la barra recorta lo que se le sale.
 */
export function EnlaceMenu<T extends string>({
  activa,
  etiqueta,
  flotante,
  className,
  children,
  ...props
}: Omit<ComponentProps<typeof Link>, "href"> & { href: Route<T>; activa: boolean; etiqueta: string; flotante: boolean }) {
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const mostrar = (el: HTMLElement) => {
    if (!flotante) return;
    const r = el.getBoundingClientRect();
    setPos({ x: r.right + 8, y: r.top + r.height / 2 });
  };
  return (
    <HighlightItem
      as="li"
      value={String(props.href)}
      className={cn("relative", activa && "before:absolute before:top-[9px] before:bottom-[9px] before:-left-[16px] before:w-[3px] before:rounded-r-[3px] before:bg-lima-9")}
    >
      <Link
        {...props}
        data-active={activa}
        className={cn(PILDORA, className)}
        onPointerEnter={(e) => mostrar(e.currentTarget)}
        onFocus={(e) => mostrar(e.currentTarget)}
        onPointerLeave={() => setPos(null)}
        onBlur={() => setPos(null)}
      >
        {children}
        {flotante &&
          pos &&
          createPortal(
            <motion.span
              role="tooltip"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 30 }}
              style={{ left: pos.x, top: pos.y, transformOrigin: "left center" }}
              className="pointer-events-none fixed z-50 -translate-y-1/2 rounded-lg bg-foreground px-3 py-1.5 text-xs font-medium text-background"
            >
              {etiqueta}
            </motion.span>,
            document.body,
          )}
      </Link>
    </HighlightItem>
  );
}
