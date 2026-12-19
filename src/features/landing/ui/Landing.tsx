import type { ReactNode } from "react";
import { Historia } from "./Historia";
import { Movimiento } from "./Movimiento";
import { Preguntas } from "./Preguntas";
import { Cabecera, Cierre, Contraste, Funciones, Quien } from "./Secciones";

/**
 * La portada: cabecera, la historia con el teléfono (problema y tres pasos), lo que más hace, antes y con Kora, quién la
 * hace, preguntas y el formulario de la lista. Todo es HTML del servidor; Movimiento solo agrega el movimiento. El
 * formulario lo pone la ruta, porque una feature no importa la interfaz de otra.
 */
export function Landing({ formulario }: { formulario: ReactNode }) {
  return (
    <>
      <Cabecera />
      <main>
        <Historia />
        <Funciones />
        <Contraste />
        <Quien />
        <Preguntas />
        <Cierre formulario={formulario} />
      </main>
      <Movimiento />
    </>
  );
}
