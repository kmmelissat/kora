import type { ReactNode } from "react";

/** Íconos de línea para las pantallas del teléfono. Heredan el color del texto (`currentColor`). */
function Base({ children, tamano = 18, relleno = false }: { children: ReactNode; tamano?: number; relleno?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width={tamano}
      height={tamano}
      viewBox="0 0 24 24"
      fill={relleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={relleno ? 0 : 1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

type P = { tamano?: number };

export const IcoInicio = (p: P) => (
  <Base {...p}>
    <path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-5H9v5H5a1 1 0 0 1-1-1z" />
  </Base>
);
export const IcoProductos = (p: P) => (
  <Base {...p}>
    <path d="M6 8h12l1 12H5z" />
    <path d="M9 8a3 3 0 0 1 6 0" />
  </Base>
);
export const IcoPedidos = (p: P) => (
  <Base {...p}>
    <path d="M4 7l8-4 8 4v10l-8 4-8-4z" />
    <path d="M4 7l8 4 8-4M12 11v10" />
  </Base>
);
export const IcoGestion = (p: P) => (
  <Base {...p}>
    <path d="M5 20V10M12 20V4M19 20v-7" />
  </Base>
);
export const IcoBuscar = (p: P) => (
  <Base {...p}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16l4 4" />
  </Base>
);
export const IcoCorazon = (p: P) => (
  <Base {...p}>
    <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.600-7 10-7 10z" />
  </Base>
);
export const IcoCamara = (p: P) => (
  <Base {...p}>
    <path d="M4 8h3l1.500-2h7L17 8h3v11H4z" />
    <circle cx="12" cy="13" r="3.500" />
  </Base>
);
export const IcoEnlace = (p: P) => (
  <Base {...p}>
    <path d="M10 14a4 4 0 0 0 5.700 0l3-3a4 4 0 0 0-5.700-5.700l-1 1" />
    <path d="M14 10a4 4 0 0 0-5.700 0l-3 3a4 4 0 0 0 5.700 5.700l1-1" />
  </Base>
);
export const IcoCheck = (p: P) => (
  <Base {...p}>
    <path d="M5 12.500l4.500 4.500L19 7.500" />
  </Base>
);
export const IcoAtras = (p: P) => (
  <Base {...p}>
    <path d="M15 5l-7 7 7 7" />
  </Base>
);
export const IcoEnviar = (p: P) => (
  <Base {...p} relleno>
    <path d="M3.500 11.200L20 4l-5 16-3.400-6.300z" />
  </Base>
);
export const IcoMic = (p: P) => (
  <Base {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5.500 11a6.500 6.500 0 0 0 13 0M12 17.500V21" />
  </Base>
);
export const IcoMas = (p: P) => (
  <Base {...p}>
    <path d="M12 5v14M5 12h14" />
  </Base>
);
export const IcoCampana = (p: P) => (
  <Base {...p}>
    <path d="M6 16V11a6 6 0 0 1 12 0v5l1.500 2h-15zM10 20a2 2 0 0 0 4 0" />
  </Base>
);
export const IcoWhatsApp = (p: P) => (
  <Base {...p} relleno>
    <path d="M12 2.500a9.400 9.400 0 0 0-8 14.300L2.600 21.500l4.800-1.300A9.400 9.400 0 1 0 12 2.500zm4.900 13.100c-.2.600-1.200 1.200-1.700 1.200-.4.100-1 .1-3.300-.8-2.800-1.200-4.600-4.100-4.700-4.300-.1-.2-1.100-1.500-1.100-2.800s.7-2 1-2.200c.2-.3.500-.3.700-.3h.5c.2 0 .4 0 .6.500l.9 2.100c.1.200.1.300 0 .5l-.4.600c-.1.100-.3.300-.1.600.2.300.8 1.300 1.700 2.100 1.200 1 2.100 1.300 2.400 1.500.3.100.5.100.6-.1l.9-1c.2-.3.400-.2.600-.1l2 1c.3.100.5.200.5.300.1.100.1.600-.1 1.100z" />
  </Base>
);

/** Señal, wifi y batería de la barra de estado del teléfono. */
export function Senal() {
  return (
    <svg aria-hidden="true" width="17" height="11" viewBox="0 0 17 11" fill="currentColor">
      <rect x="0" y="7" width="3" height="4" rx="0.8" />
      <rect x="4.600" y="5" width="3" height="6" rx="0.8" />
      <rect x="9.200" y="2.500" width="3" height="8.500" rx="0.8" />
      <rect x="13.800" y="0" width="3" height="11" rx="0.8" />
    </svg>
  );
}
export function Wifi() {
  return (
    <svg aria-hidden="true" width="16" height="11" viewBox="0 0 16 11" fill="currentColor">
      <path d="M8 2.200c2.200 0 4.200.9 5.700 2.300l1-1.100A9.500 9.500 0 0 0 8 .7 9.500 9.500 0 0 0 1.300 3.400l1 1.100A8 8 0 0 1 8 2.200z" />
      <path d="M8 5.600c1.300 0 2.500.5 3.400 1.300l1-1.100A6.800 6.800 0 0 0 8 4.100a6.800 6.800 0 0 0-4.400 1.700l1 1.100A5.300 5.300 0 0 1 8 5.600z" />
      <path d="M8 9c.6 0 1.100-.2 1.500-.6L8 6.900 6.500 8.400c.4.400.9.600 1.500.6z" />
    </svg>
  );
}
export function Bateria() {
  return (
    <svg aria-hidden="true" width="26" height="12" viewBox="0 0 26 12" fill="none">
      <rect x="0.500" y="0.500" width="22" height="11" rx="3.200" stroke="currentColor" opacity="0.4" />
      <rect x="2" y="2" width="17" height="8" rx="2" fill="currentColor" />
      <path d="M24 4v4c.8-.3 1.400-1.100 1.400-2s-.6-1.700-1.400-2z" fill="currentColor" opacity="0.45" />
    </svg>
  );
}
