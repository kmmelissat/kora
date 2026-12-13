import type { ComponentProps } from "react";

/** La tarjeta de Kora para Inicio: blanca, borde fino, sombra mínima. El relleno se cambia pasando su propia clase `p-*`. */
export function Panel({ className = "", ...props }: ComponentProps<"div">) {
  const relleno = /(^|\s)p-/.test(className) ? "" : "p-5 md:p-6";
  return <div className={`min-w-0 rounded-[24px] bg-card dark:border dark:border-border shadow-[0_1px_2px_rgb(14_31_43/0.05),0_4px_16px_rgb(14_31_43/0.04)] ${relleno} ${className}`} {...props} />;
}

/** El cuadrito de color con un ícono: el pop de cada tarjeta. */
export function FichaIcono({ children, color = "bg-ficha-celeste" }: { children: React.ReactNode; color?: string }) {
  return (
    <span aria-hidden="true" className={`flex size-10 shrink-0 items-center justify-center rounded-[14px] text-teal-oscuro ${color}`}>
      {children}
    </span>
  );
}
