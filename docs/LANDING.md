# Landing nueva de Kora

Lo que la landing tiene que ser, juntado de todos los pedidos y correcciones hasta el 14 de diciembre de 2026. Se lee antes de tocar código de la landing. Lo marcado como **(propuesta)** todavía no está aprobado.

## 1. El corazón (no se negocia)

- **En 5 segundos se entiende:** Kora es tu tienda en línea y tus cuentas claras si vendés por Instagram y WhatsApp.
- **Moderna, profesional, creativa y muy detallada.**
- **Impresiona mostrando el producto, no con adornos.**
- **Solo promete lo que la app ya hace.**
- **Componentes reales de la app** con datos de ejemplo, de solo lectura. Sin mockups dibujados aparte.
- Pantallas **grandes, de frente y legibles**. 

## 2. Cómo se tiene que sentir

- **Con vida y energía.** Nada plano ni aburrido.
- **Transiciones que guían:** una cosa se transforma en la siguiente y el mismo elemento viaja entre escenas.
- **No se siente larga ni pesada.** 
- **Ordenada pero creativa.** No una pila de cuadros.
- **Cada animación explica algo.**

Referencias, solo para el movimiento y el ritmo, **nunca para copiar su estilo**: [loopsii.com](https://loopsii.com/), [jitter.video](https://jitter.video/) y [gsap.com](https://gsap.com/).

## 3. Lo que ya se rechazó

| Rechazado | Por qué |
|---|---|
| Kori (la moneda) como protagonista | Acompaña, no es el centro |
| La blusa como objeto central | Se ve fake |
| Poca información, pocas secciones | Falta contenido |
| Bloques de color planos, "solo cuadros" | Sin creatividad, sin vida |
|  |  |
| "Así se vende hoy" con notas sueltas | Se siente raro |
|  |  |
| Mosaico de figuras geométricas | Copia de Loopsii |
|  |  |
| Etiquetas de cartón, repisas, monedas de caricatura, rebotes | No se ve profesional |
| Frases sueltas ("Abrí tienda", "Que se vaya juntando") | No dicen qué hace Kora |
| Hero con fotos de productos sueltas | El lugar más importante no muestra Kora |

## 4. Secciones

1. **Hero:** titular, subtítulo, botón y **la app entrando por capas**.
2. **El problema:** mensajes, apartados y cuentas en papel.
3. **La solución en scroll fijado:** foto → producto → enlace → pedido → ganancia.
4. **Funciones:** catálogo, inventario, pedidos, envíos y ganancia. Cada una con "qué te resuelve" y la parte importante de su pantalla ampliada.
5. **Antes y con Kora.**
6. **Precios, preguntas frecuentes y cierre** con lista de espera.

## 5. Texto

Voseo. Se dice "dinero", nunca "plata". Cada título dice qué hace Kora, no es un eslogan.

| Escena | Título | Apoyo |
|---|---|---|
| Hero | Tu tienda en línea y tus cuentas claras | Para quienes venden por Instagram y WhatsApp. |
| Problema | Vender por chat se desordena rápido | Precios que repetís, apartados de memoria y pagos sin anotar. |
| Enlace | Compartí un solo enlace | Tus clientes ven precios y existencias, y compran o apartan sin crear cuenta. |
| Pedidos | Cada pedido, en su lugar | Quién pagó, quién debe y qué falta enviar. |
| Ganancia | Sabé cuánto ganás en cada venta | Anotás el costo una vez y Kora calcula el resto. |
| Cierre | Unite a la lista de espera | Estamos en beta. Te escribimos cuando haya un lugar para vos. |

## 6. Técnica

- Next.js, Tailwind y GSAP, en la rama `landing-kora`. La página temporal es `/landing-nueva`; la landing de `/` no se toca.
- Texto renderizado en servidor, title, meta description, Open Graph, datos estructurados e imágenes con `next/image`.

## 7. Cómo se trabaja

1. Se aprueba este documento.
3. Con el visto bueno, el resto. No se avanza sin él.

## 8. El hero (propuesta)



## 9. Falta decidir

- [ ] ¿El hero de la sección 8 es el que querés?
- [ ] ¿Qué referencia o pantalla tiene la "vida" que buscás en el hero?
- [ ] ¿Qué es hoy la marca de Kora además del logo, el violeta y el lima? (formas, texturas, tono)
