# Landing de Kora: propuesta "Las palabras se vuelven la app"

Propuesta de concepto para la landing nueva (`/landing-nueva`), 15 de diciembre de 2026. **Está en discusión: nada de esto está aprobado.** Complementa a [LANDING.md](LANDING.md) (lo que la landing tiene que ser y lo ya rechazado) y no lo reemplaza.

## 1. Por qué un concepto nuevo

Las versiones anteriores se sentían como una pila de secciones con efectos sueltos: la ventana de la app que se corre, fondos que se abren en círculo, piezas flotando. Cada efecto era correcto, pero no había **un gesto propio** que se repitiera de arriba a abajo (la idea que LANDING.md toma de todas las referencias). La propuesta es ese gesto.

## 2. El gesto

> **Cada palabra grande se vuelve la pieza real de la app que la demuestra, y esa pieza se vuelve la pantalla de la siguiente sección.**

Ejemplo, en el hero: "tienda" se vuelve una tarjeta de producto con su precio; "en línea" se vuelve el enlace de la tienda; "cuentas" se vuelve una cuenta clara (precio − costo = ganancia). Los productos y montos son solo de ejemplo y van cambiando: ninguno es el centro.

Sale de lo que hace Kora (convertir lo que se dice en cuentas claras), usa la tipografía de la marca (Cal Sans) como protagonista y mantiene la cuadrícula de plano del fondo.

## 3. El hilo: el propio gesto, no un objeto

No hay un producto, personaje ni objeto protagonista. Lo que une la página es **la transformación**: la palabra se vuelve pieza, la pieza se vuelve pantalla, la pantalla trae la siguiente palabra. Una sola capa fija lleva la pieza que se está transformando, pero esa pieza cambia de contenido en cada escena (tienda, pedido, envío, ganancia) y nunca es "la historia de" un producto.

## 4. Las super transiciones

| # | De → a | Qué pasa |
|---|---|---|
| 1 | **Hero → Enlace** | La píldora "en línea · kora.app/tu-tienda" se estira y se vuelve la barra de direcciones de una ventana a pantalla completa. Adentro cae la tienda con sus fotos |
| 2 | **Enlace → Pedido** | Una tarjeta de producto de la tienda cae en la lista de Pedidos y se convierte en una fila: la foto pasa a miniatura, el precio a la columna Total y el "+" al chip de estado |
| 3 | **Pedido → Envío** | El chip "Preparando" se estira hasta ser una línea que se dibuja de Santa Tecla a San Miguel. La miniatura recorre la ruta como paquete |
| 4 | **Envío → Ganancia** | Al llegar, una cuenta (precio − costo = ganancia) vuelve gigante y llena la pantalla. La ganancia se parte y vuela a una gráfica, donde es la primera barra |
| 5 | **Ganancia → Kori** | La barra se vuelve una burbuja de chat ("¿cuánto gané esta semana?"). La respuesta se escribe con el scroll y, mientras Kori ejecuta órdenes, las piezas de atrás cambian |

## 5. El resto de la página, con el mismo gesto

| Sección | Cómo aplica el gesto |
|---|---|
| **Y además** | Seis palabras ("persona", "promos", "reseñas", "equipo", "publicar", "tus datos") en un recorrido horizontal fijado. Cada una se vuelve su pieza al pasar: caja, etiqueta 2x1, estrellas, avatares, sello VENDIDO, chip CSV |
| **Antes / Con Kora** | A la izquierda, frases sueltas en tipografía ("¿ya cobré?"). A la derecha, las mismas frases ya hechas píldoras de la app. Al bajar, cada frase se transforma en su píldora |
| **Precios** | Los montos gigantes se vuelven la tarjeta de su plan, con los checks entrando uno a uno |
| **Preguntas** | Cada pregunta es texto grande y al abrirse se vuelve la píldora de respuesta |
| **Cierre** | Todas las píldoras vuelven a juntarse arriba. El campo del correo es una píldora y, al enviar, se vuelve ✓. El titular final se arma completo, con las palabras ya convertidas |

## 6. Cómo se arma

- Next.js, Tailwind y **GSAP**, sin CSS suelto. ScrollTrigger (línea de tiempo maestra y fijados), **Flip** (la pieza viajera entre escenas), **SplitText** (palabras y letras) y **MotionPath** (la ruta del envío).
- **Una sola capa fija** que lleva la pieza en transformación, en vez de piezas distintas por sección.
- **Componentes reales de la app** con datos de ejemplo coherentes entre escenas (una tienda de ejemplo con varios productos, pedidos y clientes), sin que un producto sea el protagonista.
- **Celular:** las mismas transformaciones, una pieza a la vez y sin fijados pesados. Con "menos movimiento": cada sección queda en su estado final.
- **Rendimiento:** solo transforms y opacidad; nada de animar layout.
- El hero tiene que verse **entero a primera vista** en cualquier dispositivo (regla de LANDING.md).

## 7. Riesgos

1. **Parece lo ya rechazado.** LANDING.md descarta "hero donde un mensaje se convierte en venta" y poner un objeto como protagonista. Acá el hilo es el gesto, no un mensaje ni un producto. Aun así hay que vigilar que no se sienta igual.
2. **Las transiciones 1 a 5 son difíciles.** Convertir una píldora en una ventana o en una fila real, con componentes de distinto tamaño, se ve fluido o se ve roto. Si salen a medias, es mejor un corte limpio.
3. **Tono.** Las píldoras con borde grueso y sombra dura son juguetonas. Encajan con la landing (el panel sigue siendo sobrio) pero pueden verse caricaturescas si no se afinan espaciados, pesos y sombras.
4. **El hero en bucle sin scroll se siente a anuncio.** El movimiento tiene que responder al scroll y al cursor.
5. **Kori no es protagonista** (regla de LANDING.md): aparece solo en la escena del chat.

## 8. Cómo validarlo antes de construir todo

1. Construir **solo la transición 1** (píldora "en línea" → ventana de la tienda), con los componentes reales y atada al scroll.
2. Si se siente fluida y profesional, seguir con la 2 y 3, y recién después con el resto de la página.
3. Si no, cambiar de concepto antes de invertir en las demás secciones.

## 9. Pendiente de decidir

- Si el concepto se aprueba o se ajusta.
- Precios: hoy la landing muestra el plan Gratis y "Hoy no pagás nada", y eso contradice que Kora no será gratis. Hay que decidir cómo se muestran antes de publicar.
- Qué productos de ejemplo se muestran (ninguno como protagonista).
