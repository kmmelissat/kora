/** Un precio que rueda como contador: cada cifra es una tira del 0 al 9 que se corre hasta la suya (CSS). */
export function Rodillo({ texto }: { texto: string }) {
  return (
    <span className="rodillo">
      <span className="sr-only">{texto}</span>
      <span aria-hidden="true">
        {Array.from(texto, (c, i) =>
          // La `key` cuenta desde la derecha: así los centavos y unidades siguen siendo las mismas tiras
          /\d/.test(c) ? (
            <span key={texto.length - i} className="rueda">
              <span style={{ translate: `0 -${c}em` }}>{"0\n1\n2\n3\n4\n5\n6\n7\n8\n9"}</span>
            </span>
          ) : (
            <span key={texto.length - i}>{c}</span>
          ),
        )}
      </span>
    </span>
  );
}
