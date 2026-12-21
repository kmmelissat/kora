import { textos } from "@/lib/textos";

// Chip pequeño para lo que propuso la IA: siempre editable, nunca protagonista.
export function Sugerido() {
  return (
    <span className="ml-2 rounded-full bg-violeta-3 dark:bg-violeta-12 px-2 py-0.5 text-xs font-medium text-violeta-11 dark:text-violeta-4">
      {textos.productos.form.sugerido}
    </span>
  );
}
