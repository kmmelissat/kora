/** Los pasos de lo que viene, para un estado vacío: tarjetas numeradas. Va como hijo de `EmptyState`. */
export function PasosVacio({ pasos }: { pasos: readonly { titulo: string; texto: string }[] }) {
  return (
    <ol className="my-3 grid w-full max-w-3xl gap-3 text-left sm:grid-cols-3">
      {pasos.map((p, i) => (
        <li key={p.titulo} className="rounded-tarjeta border border-linea p-4">
          <span aria-hidden="true" className="mb-2.5 flex size-8 items-center justify-center rounded-full bg-violeta-3 font-bold text-violeta-11 dark:bg-violeta-12 dark:text-violeta-4">
            {i + 1}
          </span>
          <p className="font-bold">{p.titulo}</p>
          <p className="text-sm text-texto-2">{p.texto}</p>
        </li>
      ))}
    </ol>
  );
}
