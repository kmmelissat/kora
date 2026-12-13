import { Monito } from "@/components/ui/Monito";

export type PoseLotito = "asoma" | "saluda" | "thumbsup" | "calculadora" | "celular";

/** Kori en la pose que toca. */
export function LotitoMas({ nombre, className = "w-24" }: { nombre: PoseLotito; className?: string }) {
  return <Monito nombre={nombre} className={className} />;
}
