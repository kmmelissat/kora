/** Las cuentas de los planes de Kora en la landing. Los precios vienen en dólares (4.99), no en centavos. */
type Plan = { mensual: number; anual: number };

/** Lo que se ahorra al pagar el año de una vez en vez de doce meses. */
export const ahorroAnual = (p: Plan): number => Math.round((p.mensual * 12 - p.anual) * 100) / 100;

/** Lo que sale cada mes si se paga el año. */
export const mensualDelAnual = (p: Plan): number => Math.round((p.anual / 12) * 100) / 100;

/** "4.99": el monto con dos decimales, para los textos de la landing que ya ponen el signo. */
export const dolaresDelPlan = (dolares: number): string => dolares.toFixed(2);
