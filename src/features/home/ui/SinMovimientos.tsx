import Link from "next/link";
import { textos } from "@/lib/textos";
import { Panel } from "./Panel";

const t = textos.inicio;

/** Lo que va en lugar del gráfico cuando en el periodo no hubo dinero ni pedidos. */
export function SinMovimientos() {
  return (
    <Panel className="flex h-full flex-col items-center justify-center gap-3 text-center">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/kora/kori-senala.svg" alt="" className="size-[112px]" />
      <h2 className="text-lg">{t.sinDatosTitulo}</h2>
      <p className="text-sm text-muted-foreground">{t.sinDatosTexto}</p>
      <Link href="/vender" className="inline-flex h-12 items-center rounded-full bg-primary px-6 font-semibold text-primary-foreground hover:bg-primary-hover">
        {t.registrarVenta}
      </Link>
    </Panel>
  );
}
