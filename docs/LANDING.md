# Landing nueva de Kora

Lo que la landing tiene que ser, juntado de todos los pedidos y correcciones hasta el 14 de diciembre de 2026. Se lee antes de tocar código de la landing. Lo marcado como **(propuesta)** todavía no está aprobado.

## 1. El corazón (no se negocia)

- **En 5 segundos se entiende:** Kora es tu tienda en línea y tus cuentas claras si vendés por Instagram y WhatsApp.
- **Moderna, profesional, creativa y muy detallada.**
- **Impresiona mostrando el producto, no con adornos.**
- **Solo promete lo que la app ya hace.**
- **Componentes reales de la app** con datos de ejemplo, de solo lectura. Sin mockups dibujados aparte.
- Pantallas **grandes, de frente y legibles**.
- **El hero entero se ve a primera vista en cualquier dispositivo:** titular, subtítulo, botón y app, sin bajar y sin nada cortado. En celular la app se muestra más compacta, nunca recortada, contando las barras del navegador. Se prueba en 360×640, 390×844, 768×1024, 1366×768, 1920×1080 y celular acostado.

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
| "Así se vende hoy" con notas sueltas | Se siente raro |
| Mosaico de figuras geométricas | Copia de Loopsii |
| Etiquetas de cartón, repisas, monedas de caricatura, rebotes | No se ve profesional |
| Frases sueltas ("Abrí tienda", "Que se vaya juntando") | No dicen qué hace Kora |
| Hero con fotos de productos sueltas | El lugar más importante no muestra Kora |
| Hero donde un mensaje se convierte en venta | No gustó |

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
2. Con el visto bueno, el resto. No se avanza sin él.

## 8. Referencias: qué se toma de cada una

Solo la idea de cómo se mueve o cómo guía. Nunca su estilo.

| Referencia | Lo que hace bien |
|---|---|
| [savetoshelf.com](https://www.savetoshelf.com/) | El producto se usa solo en el hero (la búsqueda se escribe), y el desorden cae y se junta en un lugar |
| [tara.com](https://tara.com/) | Una frase se arma al bajar; el producto se queda quieto y cambia lo de adentro; cada parte tiene su color a pantalla completa |
| [ohhmydesign.com](https://www.ohhmydesign.com/) | Se siente en vivo (cursor, conversación); el recorrido va de lado |
| [dabbit.app](https://dabbit.app/) | El gesto propio del producto (tomar un color) es la decoración de toda la página |
| [maze.co](https://maze.co/) | Titulares que entran por líneas, piezas reales del producto alrededor, palabras en cinta |
| [trake.app](https://www.trake.app/about) | Las muestras del producto entran en perspectiva y luego se ve la app completa |
| [waxyweb.com](https://waxyweb.com/) | Formas grandes, color sin miedo y humor |

**Lo que tienen en común:** cada página tiene **un gesto propio, salido de lo que hace el producto**, y lo repite de arriba abajo.

## 9. Hero y viaje (prototipo, 15 dic)

Un solo gesto de arriba a abajo: **la misma ventana de la app viaja**. Código: `src/features/landing/nueva/Historia.tsx` (Tailwind + GSAP, sin CSS suelto).

1. **Acto 1, la app se usa sola:** la ventana se levanta en 3D; un cursor toca la taza en la tienda, cae el pedido #17 en Pedidos y la ganancia sube en Inicio. Si bajan antes de que termine, el acto se completa.
2. **Acto 2, fijado y atado al scroll:** el titular sube y se va, la ventana se corre a la derecha y más grande, y por cada función (enlace, inventario, pedidos, envíos, ganancia) el fondo se abre en círculo desde la ventana, cambia la pantalla y se asoma la pieza real de esa función.
3. **Antes / Con Kora:** los apuntes están regados y al bajar cada uno vuela a su fila, se tacha y se vuelve pedido, gasto o apartado.

Con "menos movimiento" queda Inicio armado y las funciones en una lista simple. Falta el visto bueno. Por rehacer con el mismo estilo: Problema, Kori, Y además, Precios, Preguntas y cierre.
