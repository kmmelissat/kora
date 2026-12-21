import type { ReactNode } from "react";
import { Escenario } from "./Escenario";
import { Frase, Mas } from "./Mas";
import { Movimiento } from "./Movimiento";
import { Preguntas } from "./Preguntas";
import { Cabecera, Cierre } from "./Secciones";

const SCROLL_ARRIBA = `if(!location.hash){history.scrollRestoration="manual";scrollTo(0,0)}`;

/**
 * La portada, en un solo hilo: un escenario que se transforma al bajar (el titular, el problema, tu tienda, el pedido y tus cuentas), el riel
 * de "Y además", una frase, las preguntas y la lista de espera. Todo es HTML del servidor; Movimiento solo agrega el movimiento. El formulario
 * lo pone la ruta, porque una feature no importa la interfaz de otra.
 */
export function Landing({ formulario }: { formulario: ReactNode }) {
  return (
    <>
      {/* Corre antes del primer pintado: sin esto el navegador restaura el scroll de la visita anterior y se ve "Qué incluye" un instante antes de que Movimiento vuelva arriba */}
      <script dangerouslySetInnerHTML={{ __html: SCROLL_ARRIBA }} />
      <noscript>
        <style>{`.esc-mas[data-pendiente]{visibility:visible!important}`}</style>
      </noscript>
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
