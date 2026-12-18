import type { Route } from "next";

/**
 * Una ruta armada con datos (`/productos/${codigo}`) para guardarla donde se espera un `Route`: el genérico la valida
 * contra las páginas que existen (con typedRoutes, un error de tipeo no compila) y recién después se ensancha.
 * A diferencia de `as Route`, que acepta cualquier texto.
 */
export const ruta = <T extends string>(href: Route<T>): Route => href as Route;

/** La ruta con sus parámetros (`?q=…&saldo=1`), o sola si no queda ninguno. La ruta se valida; los parámetros no. */
export function conBusqueda(base: Route, params: URLSearchParams | string): Route {
  const s = params.toString().replace(/^\?/, "");
  return (s ? `${base}?${s}` : base) as Route;
}

/** La misma ruta con un ancla (`/marketplace#todos`), o solo el ancla (`#nuevos`) para saltar dentro de la página. */
export const conAncla = (ancla: string, base?: Route): Route => `${base ?? ""}#${ancla}` as Route;

/**
 * Una ruta armada con los pedazos de la dirección en la que ya está la persona (las migas). No se puede validar al
 * compilar, pero sale de una página que existe.
 */
export const rutaDeLaDireccion = (partes: readonly string[]): Route => `/${partes.join("/")}` as Route;
