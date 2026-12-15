import type { ReactNode } from "react";

export const FOTO = "/landing/nueva/taza.webp";

/** Los componentes reales de la app, ya armados por la ruta (una feature no importa la ui de otra). */
export type Muestras = Record<
  "catalogo" | "vitrina" | "tienda" | "ficha" | "lleva" | "progreso" | "envio" | "ganancia" | "inventario" | "pedidos" | "balance",
  ReactNode
>;
