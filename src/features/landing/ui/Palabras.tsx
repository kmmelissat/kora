import { Fragment } from "react";

/**
 * Un titular partido en palabras (`.wd`) para que la animación las haga entrar una por una desde una máscara. Sigue siendo
 * texto real: el espacio entre palabras queda fuera de la máscara para que no se junten.
 */
export function Palabras({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <>
      {texto
        .split(/\s+/)
        .filter(Boolean)
        .map((palabra, i) => (
          <Fragment key={i}>
            <span className="inline-block overflow-hidden pb-[0.14em] align-bottom [margin-bottom:-0.14em]">
              <span className={`wd inline-block will-change-transform ${className}`}>{palabra}</span>
            </span>{" "}
          </Fragment>
        ))}
    </>
  );
}

/**
 * Un titular partido en letras (`.lt`), cada palabra en su propio bloque para que no se corte a la mitad. Las letras son
 * decoración animada: el texto completo va en `aria-label` y las letras se esconden al lector de pantalla.
 */
export function Letras({ texto }: { texto: string }) {
  return (
    <>
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {texto
          .split(/\s+/)
          .filter(Boolean)
          .map((palabra, i) => (
            <Fragment key={i}>
              <span className="inline-block whitespace-nowrap">
                {Array.from(palabra).map((letra, j) => (
                  <span key={j} className="lt inline-block will-change-transform">
                    {letra}
                  </span>
                ))}
              </span>{" "}
            </Fragment>
          ))}
      </span>
    </>
  );
}
