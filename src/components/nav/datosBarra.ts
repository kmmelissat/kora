export type DatosBarra = {
  usuario: { nombre: string; detalle: string; logo: string | null };
  /** Avance de la meta del mes */
  meta: { porcentaje: number };
  /** Pedidos que esperan algo: el contador de Pedidos */
  porAtender: number;
  /** La dirección de su tienda pública; vacío si no la tiene activa */
  slug: string;
  tieneLocal: boolean;
  esDuena: boolean;
  puedeGestionar: boolean;
};

export const DATOS_EJEMPLO: DatosBarra = {
  usuario: { nombre: "Mr. Vinyls", detalle: "Titular del negocio", logo: null },
  meta: { porcentaje: 62 },
  porAtender: 3,
  slug: "mr-vinyls",
  tieneLocal: true,
  esDuena: true,
  puedeGestionar: true,
};
