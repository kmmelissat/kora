const COLUMNAS = 36;
const FILAS = 5;

/** El paso a la sección siguiente: cuadritos de su color que la van armando con el scroll (`Animaciones`). */
export function Pixeles({ color, orden }: { color: string; orden: number }) {
  return (
    <div className="pixeles" aria-hidden="true" style={{ color, zIndex: orden }}>
      {Array.from({ length: COLUMNAS * FILAS }, (_, i) => (
        <i key={i} data-fila={Math.floor(i / COLUMNAS)} />
      ))}
    </div>
  );
}
