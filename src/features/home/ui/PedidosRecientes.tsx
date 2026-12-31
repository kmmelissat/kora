import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { Panel } from "./Panel";
import { StatusChip } from "@/components/ui/StatusChip";
import type { Pedido } from "@/features/orders/repositorio";
import { urlFoto } from "@/lib/fotos";
import { formatearDolares, formatearFecha } from "@/lib/formato";
import { ruta } from "@/lib/ruta";
import { textos } from "@/lib/textos";

const t = textos.inicio;

export function PedidosRecientes({ pedidos }: { pedidos: Pedido[] }) {
  return (
    <Panel className="flex flex-col gap-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{t.recientesTitulo}</h2>
          <p className="text-sm text-texto-2">{t.recientesTexto}</p>
        </div>
        <Link
          href="/pedidos"
          className="inline-flex h-[32px] shrink-0 items-center gap-1.5 rounded-md border border-linea-fuerte bg-superficie px-3 text-[13px] font-semibold text-texto transition-[color,background-color,border-color,transform] duration-[120ms] ease-kora hover:bg-superficie-2 active:scale-[0.98] active:bg-superficie-3 focus-visible:border-primary focus-visible:outline-none max-md:h-[40px]"
        >
          {t.verPedidos}
          <Icon nombre="adelante" className="size-4" />
        </Link>
      </div>

      {pedidos.length === 0 ? (
        <p className="rounded-2xl bg-superficie-2 px-4 py-6 text-center text-texto-2">{t.sinPedidos}</p>
      ) : (
        <ul className="flex flex-col">
          {pedidos.map((p) => {
            const cliente = p.cliente ?? textos.pedidos.sinCliente;
            const foto = p.items.find((i) => i.foto)?.foto;
            const producto = p.items[0]?.nombre ?? textos.pedidos.pedido(p.codigo);
            return (
              <li key={p.id} className="border-t border-linea first:border-t-0">
                <Link
                  href={ruta(`/pedidos/${p.codigo}`)}
                  className="flex min-h-16 items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-superficie-2"
                >
                  {foto ? (
                    <Image src={urlFoto(foto)} alt="" width={40} height={40} className="size-10 shrink-0 rounded-full border border-linea object-cover" />
                  ) : (
                    <span
                      aria-hidden="true"
                      className={`flex size-10 shrink-0 items-center justify-center rounded-full text-sm font-bold bg-foreground text-accent dark:bg-secondary`}
                    >
                      {cliente.trim().charAt(0).toUpperCase() || "?"}
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold">{cliente}</p>
                    <p className="truncate text-sm text-texto-2">
                      {producto}
                      {p.items.length > 1 && ` ${t.masProductos(p.items.length - 1)}`} · {formatearFecha(p.creadoEn)}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <p className="font-heading text-base">{formatearDolares(p.total)}</p>
                    <StatusChip estado={p.estado} discreto />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}
