import { useSyncExternalStore } from "react";

const CONSULTA = "(max-width: 767px)";

const suscribir = (avisar: () => void) => {
  const mql = window.matchMedia(CONSULTA);
  mql.addEventListener("change", avisar);
  return () => mql.removeEventListener("change", avisar);
};

export const useIsMobile = () => useSyncExternalStore(suscribir, () => window.matchMedia(CONSULTA).matches, () => false);
