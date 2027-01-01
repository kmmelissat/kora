import { SeccionTarjeta } from "@/components/ui/SeccionTarjeta";
import { textos } from "@/lib/textos";

const t = textos.productos.lote.guia;

/** Cómo va a ser el proceso, a la vista mientras todavía no se subió ninguna foto */
export function GuiaDeLote() {
  return (
    <SeccionTarjeta titulo={t.titulo} ayuda={t.ayuda}>
      <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {t.pasos.map((paso, i) => (
          <li key={paso.titulo} className="flex items-start gap-3 lg:flex-col lg:gap-2.5">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-superficie-2 text-sm font-semibold text-texto-2 dark:bg-noche-4">{i + 1}</span>
            <div className="min-w-0">
              <p className="text-sm font-semibold leading-tight">{paso.titulo}</p>
              <p className="mt-0.5 text-sm text-texto-2">{paso.texto}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="rounded-xl bg-superficie-2 p-3 text-sm text-texto-2 dark:bg-noche-3">{t.consejo}</p>
    </SeccionTarjeta>
  );
}
