const PIEZAS = { monedas: ["$", "$", "$"], codigo: [""], ondas: [""], dudas: ["?", "¿", "?", "?"], rayos: [""] };

/** El dibujo de fondo de cada sección: todos suaves y movidos por el scroll, ninguno igual a otro. */
export function Deco({ tipo }: { tipo: keyof typeof PIEZAS }) {
  return (
    <div className={`deco deco-${tipo}`} aria-hidden="true">
      {PIEZAS[tipo].map((signo, i) => (
        <i key={i}>{signo}</i>
      ))}
    </div>
  );
}
