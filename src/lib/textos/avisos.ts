// Cuerpos de las plantillas de WhatsApp. Son exactamente el texto que se manda a aprobar a Meta:
// {{1}}, {{2}}… son los datos que se rellenan. Si cambias uno, hay que volver a pedir su aprobación.
export const avisos = {
  apartado_nuevo:
    "Tienes un nuevo apartado en tu tienda en línea de Kora. {{1}} apartó {{2}} y tiene {{3}} para pagarlo. Revísalo en la sección de pedidos para confirmar el pago o liberar el producto.",
  apartado_por_vencer:
    "Aviso de Kora: el apartado de {{1}} ({{2}}) vence en {{3}}. Escríbele para recordarle que tiene que pagar, o libera el producto desde la sección de pedidos si ya no lo quiere.",
  apartado_vencido:
    "Aviso de Kora: el apartado de {{1}} ({{2}}) venció porque no se recibió el pago a tiempo. El producto ya volvió a estar disponible en tu tienda en línea para que otra persona lo aparte.",
  resumen_semanal:
    "Este es el resumen de tu semana en Kora: vendiste {{1}} y te quedaron {{2}} de ganancia después de gastos. El producto que más te dejó fue {{3}}. Entra a la sección de ganancia para ver el detalle completo.",
  pedido_enviado:
    "Hola {{1}}! Te escribimos de parte de {{2}}: tu pedido ya salió y va en camino. Tu número de guía para darle seguimiento es {{3}}. Si tienes cualquier duda, escríbele directamente al negocio.",
  recordatorio_abono:
    "Hola {{1}}! Te recordamos que todavía tienes un saldo pendiente de {{2}} en tu pedido con {{3}}. Puedes completar el pago con los datos que ya te enviaron cuando hiciste tu abono, y así asegurar tu producto.",
} as const;
