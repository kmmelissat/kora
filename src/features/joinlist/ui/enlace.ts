import { urlSitio } from "@/lib/sitio";

/** La dirección completa de una ruta del sitio, para pegarla en un mensaje. */
export const sitioUrl = (ruta: string): string => `${urlSitio}${ruta}`;
