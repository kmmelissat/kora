import { suscribirAEventos } from "@/lib/eventosVentana";

/** El tema del panel: se recuerda en este dispositivo. Sin nada guardado, es oscuro (el look de Kora); "sistema" se elige a propósito. */
export type Tema = "claro" | "oscuro" | "sistema";

export const CLAVE_TEMA = "kora-tema";
const EVENTO_TEMA = "kora-tema";
const SISTEMA = "(prefers-color-scheme: dark)";

export function temaElegido(): Tema {
  try {
    const t = localStorage.getItem(CLAVE_TEMA);
    return t === "claro" || t === "sistema" ? t : "oscuro";
  } catch {
    return "oscuro";
  }
}

/** Pone o quita la clase `dark` según lo elegido. */
export function aplicarTema() {
  const t = temaElegido();
  document.documentElement.classList.toggle("dark", t === "oscuro" || (t === "sistema" && matchMedia(SISTEMA).matches));
}

export function elegirTema(t: Tema) {
  try {
    localStorage.setItem(CLAVE_TEMA, t);
  } catch {}
  window.dispatchEvent(new Event(EVENTO_TEMA));
}

const eventos = suscribirAEventos(EVENTO_TEMA);

export function suscribirTema(avisar: () => void) {
  const sistema = matchMedia(SISTEMA);
  sistema.addEventListener("change", avisar);
  const quitar = eventos(avisar);
  return () => {
    sistema.removeEventListener("change", avisar);
    quitar();
  };
}

/** Lo mismo que `aplicarTema`, pero antes de pintar en la primera carga, para que no parpadee en claro. */
export const SCRIPT_TEMA = `try{var t=localStorage.getItem("${CLAVE_TEMA}");if(t!=="claro"&&(t!=="sistema"||matchMedia("${SISTEMA}").matches))document.documentElement.classList.add("dark")}catch(e){}`;
