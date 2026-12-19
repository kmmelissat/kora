import type { ReactNode } from "react";
import { Escenas } from "./Escenas";
import { Movimiento } from "./Movimiento";
import { Preguntas } from "./Preguntas";
import { Quien } from "./Quien";
import { Cabecera, Cierre } from "./Secciones";

/**
 * La portada, en un solo hilo: el problema (el chat desordenado), tu tienda con enlace, tus pedidos y tus cuentas, y la lista. Después, quién
 * la hace, las preguntas y el formulario. Todo es HTML del servidor; Movimiento solo agrega el movimiento. El formulario lo pone la ruta,
 * porque una feature no importa la interfaz de otra.
 */
export function Landing({ formulario }: { formulario: ReactNode }) {
  return (
    <>
      <Cabecera />
      <main>
        <Escenas />
        <Quien />
        <Preguntas />
        <Cierre formulario={formulario} />
      </main>
      <Movimiento />
    </>
  );
}
