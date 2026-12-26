# Estados del pedido

Generado por `src/domain/transicionesPedido.test.ts`. No se edita a mano: si cambia la regla, corre `pnpm diagramas`.

```mermaid
stateDiagram-v2
  [*] --> pendiente
  pendiente --> pagado: se cobra todo
  pendiente --> preparando: es contra entrega
  pagado --> preparando: se empieza a preparar
  preparando --> enviado: sale con la paquetera
  enviado --> entregado: llega
  pendiente --> cancelado: se cancela
  pagado --> cancelado: se cancela
  preparando --> cancelado: se cancela
  enviado --> cancelado: se cancela
  entregado --> [*]
  cancelado --> [*]
```
