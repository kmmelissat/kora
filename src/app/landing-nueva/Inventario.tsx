"use client";

import { ResumenInventario } from "@/features/products/ui/ResumenInventario";

const nada = () => {};

/** El resumen de inventario de la app, con números de ejemplo. Los botones no hacen nada: la muestra va inerte. */
export function Inventario() {
  return (
    <ResumenInventario
      resumen={{ productos: 6, unidades: 34, valorVenta: 41800, valorCosto: 23100, ventaConCosto: 41800, gananciaPotencial: 18700, sinCosto: 0 }}
      acabando={2}
      agotados={0}
      verAcabando={nada}
      verAgotados={nada}
      verSinCosto={nada}
    />
  );
}
