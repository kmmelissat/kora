import Link from "next/link";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";

/** En Inicio: reseñas de clientes que esperan que las publiques. Solo aparece si hay alguna. */
export function AvisoResenas({ pendientes }: { pendientes: number }) {
  if (pendientes <= 0) return null;
  return (
    <Link
      href="/ajustes/resenas"
      className="flex items-center gap-3 rounded-tarjeta bg-card px-5 py-3.5 font-semibold shadow-[0_1px_2px_rgb(14_31_43/0.05),0_4px_16px_rgb(14_31_43/0.04)] transition-shadow hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 dark:border dark:border-border"
    >
      <span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
        <Icon nombre="estrella" className="size-4" />
      </span>
      <span className="flex-1">{textos.resenas.pendientes(pendientes)}</span>
      <Icon nombre="diagonal" className="size-4 shrink-0 text-muted-foreground" />
    </Link>
  );
}
