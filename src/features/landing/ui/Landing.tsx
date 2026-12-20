import type { ReactNode } from "react";
import { Escenario } from "./Escenario";
import { Frase, Mas } from "./Mas";
import { Movimiento } from "./Movimiento";
import { Preguntas } from "./Preguntas";
import { Cabecera, Cierre } from "./Secciones";

/**
 * La portada, en un solo hilo: un escenario que se transforma al bajar (el titular, el problema, tu tienda, el pedido y tus cuentas), el riel
 * de "Y además", una frase, las preguntas y la lista de espera. Todo es HTML del servidor; Movimiento solo agrega el movimiento. El formulario
 * lo pone la ruta, porque una feature no importa la interfaz de otra.
 */
export function Landing({ formulario }: { formulario: ReactNode }) {
  return (
    <>
      <Cabecera />
      <main>
        <Escenario />
        <Mas />
        <Frase />
        <Preguntas />
        <Cierre formulario={formulario} />
      </main>
      <Movimiento />
    </>
  );
}
