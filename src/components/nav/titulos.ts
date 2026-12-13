import type { Route } from "next";
import { textos } from "@/lib/textos";
import { PANTALLAS } from "./acciones";

/** El nombre de cada pestaña, para la barra de arriba. */
export const TITULOS: { href: Route; etiqueta: string }[] = [{ href: "/vender", etiqueta: textos.nav.mostrador }, ...PANTALLAS];
