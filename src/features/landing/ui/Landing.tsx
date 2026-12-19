import type { ReactNode } from "react";
import { Escenas } from "./Escenas";
import { Movimiento } from "./Movimiento";
import { Preguntas } from "./Preguntas";
import { Cabecera, Cierre, Contraste, Funciones, Quien } from "./Secciones";

/**
 * La portada: cabecera, tres escenas que se transforman al bajar (el pedido, el enlace y la ganancia), lo que más hace, antes y con
 * Kora, quién la hace, preguntas y el formulario de la lista. Todo es HTML del servidor; Movimiento solo agrega el movimiento. El
 * formulario lo pone la ruta, porque una feature no importa la interfaz de otra.
 */
export function Landing({ formulario }: { formulario: ReactNode }) {
  return (
    <>
      <Cabecera />
      <main>
        <Escenas />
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
