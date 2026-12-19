/** Un titular partido en palabras (`.wd`) para que la animación las haga entrar una por una. Sigue siendo texto real. */
export function Palabras({ texto, className = "" }: { texto: string; className?: string }) {
  return (
    <>
      {texto
        .split(/\s+/)
        .filter(Boolean)
        .map((palabra, i) => (
          <span key={i}>
            <span className={`wd inline-block will-change-transform ${className}`}>{palabra}</span>{" "}
          </span>
        ))}
    </>
  );
}
