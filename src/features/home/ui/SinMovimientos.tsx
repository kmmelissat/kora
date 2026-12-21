import { ButtonLink } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { textos } from "@/lib/textos";

const t = textos.inicio;

/** Lo que va en lugar del gráfico cuando en el periodo no hubo dinero ni pedidos. */
export function SinMovimientos() {
  return (
    <EmptyState
      className="h-full justify-center"
      kori="calculadora"
      titulo={t.sinDatosTitulo}
      texto={t.sinDatosTexto}
      accion={<ButtonLink href="/vender">{t.registrarVenta}</ButtonLink>}
    />
  );
}
