# Planes de trabajo

**Borrador 2, 25 dic 2026.** Estrategia elegida: B. Sale de [MOLESTIAS.md](MOLESTIAS.md) y [VISION.md](VISION.md). Los tamaños son relativos (S, M, L, XL), sin fechas. Lo que ya existe se tomó de [FEATURES.md](FEATURES.md), que puede estar desactualizado.

## Decisiones tomadas (25 dic)

1. **Estrategia B:** un módulo completo a la vez, con una base mínima de marca antes.
2. **Marketplace oculto en el lanzamiento.** Vuelve después, rediseñado (plan 9).
3. **PWA completa entra en el lanzamiento** (plan 6): vender y ver el inventario sin conexión, y lo que resulte importante.
4. **Cobros con tarjeta no entran al lanzamiento, pero la app debe quedar lista para mostrarla** (plan 8a). Cuando la app esté más o menos completa se habla con Wompi, Pagadito u otro proveedor para que la vean. La integración real (plan 8b) viene después de esas conversaciones.
5. **Marca (26 dic): dirección A, sobria tipo iPhone, con Onest como tipografía y logo nuevo.** Superficies neutras, un solo color de acción (violeta), verde y rojo solo para dinero, lima solo en Kori, el logo y como color positivo sobre fondos tinta, un único degradado en la tarjeta de la cifra principal y sin resplandores. La línea gráfica del panel sale de sus mockups de Figma de Inicio y Vender (ver plan 1). El logo conserva la moneda y cambia la palabra "kora" a Onest. Ver plan 1.
6. **Ministerio de Economía de El Salvador:** va a haber un curso donde se presenta el producto. La app y la historia deben poder mostrarse (plan 10).

## Lo que encontré

1. **Funciones ya hay muchas.** Productos con variantes, costos, Vender con caja, pedidos, clientes, fiados, balance, movimientos, vitrina, Kori por chat. Lo que no hay: vender sin conexión (PWA), cobros con tarjeta, facturación, planes con cobro, SEO y contenido, y Kori por módulo.
2. **El problema grande es de diseño y de mensaje,** no de funciones. Por eso el orden importa más que el tamaño de cada plan.
3. **El código habla en voseo** ("Vendé como siempre. Sabé cuánto ganás."), y los textos de la app también. Esto choca con "español neutro" y con la expansión. La regla de lint ya marca el voseo.
4. **Los documentos hablan de Kora como "tu tienda en línea y tus cuentas claras".** Eso hay que reescribirlo con la visión nueva.

## Cómo empezar: tres estrategias

Se eligió la B. Las otras dos quedan por si se quiere cambiar.

### A. Base primero
Marca y componentes, y después pantalla por pantalla.
- **Orden:** 0 → 1 → 5 → 2 → 3 → 4 → 6 → 7 → 8.
- **Ventaja:** cada pantalla se rediseña una sola vez, ya con la marca final.
- **Riesgo:** pasan semanas sin que se vea nada nuevo en las pantallas, y la marca se puede decidir en abstracto.

### B. Un módulo completo a la vez
Se toma un módulo (por ejemplo Vender) y se cierra entero: diseño, usabilidad, textos, Kori. Después el siguiente.
- **Orden:** 0 → 1 (solo lo mínimo, con Vender como prueba) → módulo a módulo.
- **Ventaja:** se ve y se prueba pronto, y la marca se decide viéndola en una pantalla real.
- **Riesgo:** si la marca cambia a la mitad, hay que volver a los módulos ya cerrados.

### C. Primero lo que ve la gente
Landing, login y tienda en línea. Lo que decide si alguien se registra o compra.
- **Orden:** 0 → 1 → 7 → 4 → luego el panel.
- **Ventaja:** el mensaje nuevo llega pronto al exterior.
- **Riesgo:** la landing promete un sistema que el panel todavía no se ve como.

**Mi recomendación:** **B con una base mínima.** Primero el plan 0 (documentos) y una versión chica del plan 1 (tres opciones de marca, probadas en Inicio y Vender). Con eso decidida, se cierran los módulos en el orden de lanzamiento. La razón: hoy no sabes qué de la marca falla, y se descubre mejor viéndolo en una pantalla real que decidiéndolo en un documento.

## Los planes

### Plan 0. Documentos y mensaje (S)
**Para qué:** que los documentos digan lo mismo que la visión, y que no vuelvan a perder a nadie.
- Aprobar `VISION.md` (resolver las preguntas abiertas que sí se puedan).
- Reescribir el primer párrafo de `FEATURES.md` y actualizar su lista contra el código.
- Cambiar el mensaje viejo del pie de las páginas públicas ("Tu tienda en línea y tus cuentas claras", molestia 57) por el de `VISION.md`. Es un texto, no un rediseño.
- Archivar `PROGRESO.md` y marcar lo viejo de `app.md`, `PRECIOS.md`, `GESTION.md` y `PRODUCTOS_CREAR.md`. Preferible mover a `docs/archivo/` que borrar.
- Actualizar `CLAUDE.md` (ya no mandar a `PROGRESO.md`, y mandar a `VISION.md`).
- **Base de datos:** no.
- **Listo cuando:** `VISION.md` es el documento al que se vuelve, y cada doc viejo está al día o archivado.

### Plan 1. Marca y sistema de diseño (M, antes L)
**Para qué:** atacar las molestias 1 a 5 y 13. Descubrir por qué se siente de juguete.
1. **Diagnóstico:** capturas de las pantallas clave (Inicio, Vender, Productos, Pedidos). Ya hay una tanda en el scratchpad (cuenta con datos, cuenta con negocio vacío, tienda y páginas públicas, en celular y escritorio, tema oscuro y claro) y 7 hallazgos en `MOLESTIAS.md` (44 a 51). Falta revisar el resto. Marcar por qué se ve de juguete: tipografía, color, bordes y sombras duras, mayúsculas, círculos de colores, píldoras en todo. Lo probable es una mezcla.
2. **Tres direcciones en HTML temporal (HECHO, 26 dic),** en el scratchpad `direcciones/index.html`. No artifact, con una pantalla real (Inicio) y Vender. Por ejemplo: A) sobria tipo iPhone (neutros, un solo color de acento, tipografía limpia), B) la actual pero afinada (menos efectos, mismos colores), C) intermedia. Con tipografía, color, botón, tarjeta y empty state en cada una.
3. **Decidir (HECHO, 26 dic):** dirección A, tipografía Onest, logo nuevo.
   - **Tipografía:** Onest (se comparó con Plus Jakarta Sans, Instrument Sans y Sora; Jakarta y Instrument tienen los espacios entre palabras más estrechos, lo que molestaba). Con Onest, las cifras de ancho fijo (`tnum`) se usan solo en tablas y listas que se alinean, no en el número grande, porque ensanchan el 1.
   - **Logo:** la moneda se queda. La palabra "kora" pasa de Cal Sans a Onest, peso 700, y **la moneda se reduce al 80 %** (lo que sentías grande era la moneda, no la palabra). **Elegida: variante B** (26 dic): moneda al 70 % y "k" de 24 px (`logo-nb-*.svg`). Las otras eran A (moneda al 80 %) y C (palabra más grande). Borradores en `scratchpad/logo-nuevo/` (`logo-na-*.svg`, `logo-nb-*.svg`, `logo-nc-*.svg`), con la palabra centrada sobre el centro de la moneda (medido: ambos en y = 20 de 40; en el logo actual la palabra quedaba 2.4 px más arriba). Se pierde la chispa dentro de la "a" del logo actual; por ahora queda sin chispa, y si se quiere recuperar en otra letra se diseña aparte. Los archivos de `public/kora/` se reemplazan en el paso 10, no antes.
   - **Colores:** se mantiene la paleta (violeta, lima, turquesa, tinta), pero con la regla del paso 4: lima solo en Kori y el logo, y el violeta como único color de acción.
4. **Arreglar el contraste y dar una regla al color (HECHO y aprobado el 26 dic; aplicado solo el arreglo del `<dialog>`, el resto va en el paso 10).** Resultado y propuesta en [COLOR.md](COLOR.md): 187 fallos en páginas y 168 en modales; la causa principal es que el `<dialog>` hereda texto negro (una línea en `globals.css`). Se aplica en el paso 10, tras aprobar la regla.
   Detalle original del paso: (molestias 44, 45 y 66; el contraste parece un problema de los colores de texto del tema oscuro, sobre todo en modales y tarjetas de color): definir qué significa cada color (acción principal, positivo, negativo, aviso, neutro) y cuándo se puede usar un bloque de color grande. Revisar el contraste de todo texto sobre fondo de color (mínimo AA) en tema oscuro y claro. Revisar también el modo claro, que falta ver.
5. **Modo claro y oscuro como dos temas completos (propuesta APROBADA el 26 dic)** (molestia 52). Mockup en el scratchpad `panel-linea/index.html`. Claro: fondo `#f6f6f9`, tarjetas blancas, menú lateral tinta `#111a22`. Oscuro: fondo `#0a1017`, tarjetas `#111b25`, líneas `#213140`, texto `#eef2f5`, menú `#0d141b`, violeta como texto `#a496ee`. La tarjeta de la cifra principal usa el degradado en ambos temas, y en oscuro lleva un borde de 1 px (`#2d3f57`). En la versión clara el menú lateral oscuro es parte de la marca, pero el fondo y las tarjetas sí cambian. Pendiente: aplicarlo a los tokens (paso 10).
6. **Una sola lengua visual para el panel y las páginas públicas** (molestia 56; la base es la línea gráfica de sus mockups de Figma, aprobada el 26 dic: Onest, violeta de acción, tarjetas blancas con línea fina, tarjeta tinta con degradado para la cifra principal): hoy el panel y el login, la tienda y el marketplace parecen productos distintos, con botones principales de distinto color. Decidir qué comparten (tipografía, botones, color de acento) y qué puede cambiar la tienda de cada vendedor.
7. **Tipografía** (molestias 55 y 63): decidida, Onest. En el mockup el punto decimal separado y los espacios estrechos aparecían con Cal Sans y no con Inter ni Onest. Falta aplicarla (`next/font`, tokens `--font-sans` y `--font-heading`), quitar Cal Sans y DM Sans de las pantallas del panel y revisar el texto largo, los números y los acentos en celular real.
8. **Estado vacío como plantilla (HECHO como diseño el 26 dic, aprobado; falta aplicarlo en el paso 10)** (molestia 54). Mockup en el scratchpad `panel-linea/vacios.html`. Cuatro casos:
   - **Cuenta nueva en Inicio:** la cifra principal se queda en $0.00 con una frase que dice qué va a pasar, y una lista "Para empezar" (1 de 4, con barra de progreso y el siguiente paso resaltado con su botón) más "Kori sugiere".
   - **Módulo vacío (Pedidos, Clientes):** tarjeta compacta con mascota de 112 px, título, una frase que explica cuándo aparece algo, dos acciones y una pregunta lista para Kori (la ayuda propia del módulo, plan 5). Debajo, las columnas de la tabla en fantasma. Cada módulo cambia solo mascota, texto, acciones y columnas.
   - **Sin resultados de búsqueda o filtro:** sin mascota, con ícono pequeño y la acción "Quitar filtros".
   - **Kori legible en oscuro: contorno claro** (decidido): sus brazos y piernas son `#0E1F2B` y desaparecen sobre el fondo oscuro, así que en el tema oscuro lleva un contorno fino claro (tres `drop-shadow` de 0.6 a 1.2 px en `#e6eef4`). Se probó también una baldosa crema, descartada.
   - **Pendiente de decidir:** qué pasos entran de verdad en "Para empezar" y cómo se calcula el progreso desde los datos del negocio; los casos de Movimientos, Balance y producto sin foto no tienen mockup. Las columnas fantasma se quedan salvo que se pida quitarlas.
   Cada pantalla del plan 2 pone su propio mensaje con esta plantilla.
9. **Marco del panel en celular (APROBADO el 26 dic)** (molestias 69 y 70): **menú hamburguesa** que abre el menú lateral completo sobre un fondo oscurecido (reemplaza la barra de pestañas inferior que se había propuesto), un solo encabezado (hamburguesa, logo, búsqueda y campana) en lugar de dos, y menos margen del marco. Vender conserva su barra inferior "Cobrar" con el total. Verificado solo en capturas estáticas, falta probar el gesto de abrir y cerrar en un celular real. Es compartido por todas las pantallas, así que se decide aquí y no módulo por módulo.
- **Marco del panel, versión A (30 dic, aprobada y aplicada en escritorio):** la pantalla es una hoja redondeada (esquinas de 32 px) que flota sobre el marco oscuro (`CarcasaKora`); las tarjetas llevan sombra suave en claro y borde fino en oscuro (`--shadow-tarjeta`, `tarjeta.ts`). En la barra lateral arriba van el logo (36 px: la moneda sobre la columna de los íconos y la palabra sobre la de las etiquetas) y, a su derecha, el botón de recoger el menú (`BarraKora`; recogido queda debajo de la moneda) y Marketplace salió del menú (va oculto en el lanzamiento). Abajo del todo van «Ayuda» y una sola pieza de cuenta (`CuentaAbajo.tsx`): avatar, nombre del negocio y rol, que abre el menú con Ajustes, claro/oscuro/sistema y Cerrar sesión; recogida queda solo el avatar, alineado con los íconos, y el menú sale hacia la derecha. Antes había una tarjeta del negocio arriba y otra fila «Mi cuenta» abajo, que se repetían. El avatar salió de la barra de arriba, también en el celular. La barra de guardar de los formularios flota como una tarjeta centrada con desenfoque (`BarraFormulario`; en el celular sigue siendo franja). **Pendiente:** renombrar «Productos» a «Inventario» (decisión abierta). No hay nombre de la persona en los datos del menú, solo el del negocio.
10. **Aplicar a los fundamentos. Tanda 1 HECHA el 26 dic (sin commit):** Onest con `next/font` en `layout.tsx` y `global-error.tsx` (títulos en semibold, `.font-heading` en 600); fuentes estáticas `assets/fuentes/onest-500.ttf` y `onest-700.ttf` para las imágenes OG (se quitaron Cal Sans y DM Sans); neutros claros (`#f6f6f9` de fondo, línea `#e8e8e4`) y escala `noche-*` más honda para el oscuro; escala de radios reasignada en el tema (los nombres de Tailwind `sm` a `4xl` y `tarjeta` caen en 8, 12 y 20 px); marco y panel lisos, sin brillos, vidrio ni resplandor; logo B en `public/kora/logo.svg` y `logo-blanco.svg`; textos de `/marca` corregidos. **Tanda 2 HECHA el 26 dic (sin commit):** botones, botones de ícono y buscador a 12 px; menú lateral con ítem activo en blanco translúcido y barra lima, sin resplandor; marco y panel a sangre (sin panel redondeado ni márgenes); celular con un solo encabezado (hamburguesa, título, búsqueda, avisos y cuenta) que abre el cajón del menú; Inicio rehecho como el mockup (`HeroGanancia` con el degradado único `bg-hero`, `AccionesRapidas`, tarjeta "Para atender hoy" sin bloque lima, gráfico y pedidos recientes lado a lado); las tarjetas de cifra de Productos, Movimientos y Balance pasan a `bg-hero`; `Panel` plano (borde fino, sin sombra); estado vacío compacto con Kori con contorno claro en oscuro (`.kori-contorno`); quitado el cuadrito decorativo de los títulos; 33 botones y campos que eran píldora pasan a 12 px y 117 radios sueltos en píxeles pasan a la escala. Verificado: `tsc`, `eslint src` (0 errores), 1 019 pruebas pasando y `next build`. **Pendiente de la tanda 3 y de las pantallas:** token ámbar y avisos, contraste de lo que queda (ver `COLOR.md`), reglas de lint contra `bg-white` sin `dark:` y colores/radios sueltos, `BRANDING.md` y `/marca` reescritos, "Stock bajo" y "Cuentas por cobrar" en Inicio (necesitan consultas nuevas), pie del menú con Ayuda y cuenta, categorías en Vender, quitar Marketplace del menú (plan 4), y la tienda pública, el login y la landing, que no se tocaron.     Detalle del paso original: tokens (color, tipografía, radios, sombras). **Escala de radios aprobada el 26 dic: 8 px** (etiquetas, píldoras pequeñas, íconos internos), **12 px** (botones, campos, ítems de menú, tarjetas internas), **20 px** (tarjetas y tarjeta principal) y **999** (píldoras de filtro y avatares); radio interior = radio exterior − relleno. Reemplaza la regla anterior de "solo dos radios" (píldora y 24 px) y los 10, 12, 14, 20 y 99 px sueltos del Figma; botones (el "round raro"), tarjetas, campos, estados vacíos, íconos. Actualizar `/marca` y `BRANDING.md`.
   - **Kit de interfaz (26 dic, borrador, sin aprobar del todo):** Melissa vio que la tanda 2 dejó la app sin un sistema estable (tarjetas de distinto tamaño, el botón principal cambia de sitio, chips de colores). Se armó el kit completo en `public/diseno.html` (pública, `noindex`, también en `robots.ts` y en `PUBLICAS` de `proxy.ts`): fundamentos, botones y campos con todos sus estados, desplegables, modales, hoja del celular, avisos, listas, tablas, vacíos. Reglas ya decididas: el botón secundario lleva texto en color normal (no gris); el foco es **una sola línea violeta fina, sin resplandor ni borde doble**: en campos y en botones con borde, el propio borde pasa de gris a violeta; en botones llenos, casillas e interruptores, un contorno de 1.5 px pegado. **Estados DECIDIDOS (26 dic):** píldora sin punto, solo palabra, con la paleta viva (verde #067647 sobre #d1fadf, ámbar #b54708 sobre #fef0c7, rojo #b42318 sobre #fee4e2, violeta #4a2fe0 sobre #e9e5ff, gris #475467 sobre #eceef1; en oscuro texto claro sobre el color al 18 %). No le gustaron el chip gris ni la etiqueta suave de colores apagados. El kit ya tiene 11 secciones: fundamentos, botones, campos, desplegables y modales, listas y tablas, estructura de pantalla (menú lateral, encabezado, plantillas, celular con menú), campos avanzados (calendario y rango, subir foto, buscar y elegir, etiquetas, variantes, teléfono), tablas con orden y selección múltiple, paginación, Kori (botón y panel), páginas de estado (404, 500, venta cobrada, sin conexión, primeros pasos) y una guía de qué pieza usar para cada necesidad. Los emojis de las fotos son de relleno. Después de aprobarlo, el kit se pasa a tokens y componentes (`globals.css`, `components/ui`) y recién entonces se retoman Inicio (2a) y Vender (2b).
   - **Kit → código, bloque 1: tokens y botones (26 dic, sin commit).** `globals.css`: tokens nuevos `superficie-2/3`, `linea-fuerte`, `texto-3`, `estado-{ok,aviso,error,accion,neutro}-{fondo,texto}`, `primary-active`, sombras `menu` y `modal`, curvas `kora` y `hoja`; foco global en una sola línea de 1.5 px dentro de `@layer base` (así `focus-visible:outline-none` le gana). `Button`: 40/32/48 px (chico sube a 40 en celular), variantes primario, secundario, **texto** y **eliminar** nuevas, `peligro` solo lleno para confirmar, hover un escalón y pulsado dos más hundir al 98 %, desactivado al 45 %, prop `cargando` con ruedita. `BotonIcono` a 40/32 con línea fuerte. `BotonesKora` (61 archivos) ya no tiene estilo propio: delega en `estiloBoton`. Prueba nueva `Button.test.ts`. **Medido en la app** (claro y oscuro): normal, hover, pulsado y foco del primario y del secundario coinciden con el kit. **Siguen sin pasar al código:** los campos (sin resplandor), los estados como píldora sin punto (`StatusChip` sigue con la versión vieja), tarjetas, desplegables, modales, tablas y el menú lateral. Siguiente bloque: campos y estados.
   - **Animate UI adoptada (26 dic, sin commit).** A Melissa le encanta la librería ([animate-ui.com](https://animate-ui.com)) y quiere sus animaciones en los componentes. Se instaló `@animate-ui/react` 2.5.2 (usa `motion`, que ya estaba; los demás pares son opcionales). **Licencia:** MIT + Commons Clause: se puede usar en Kora (producto comercial); no se pueden vender ni redistribuir los componentes tal cual. **Cómo se usa:** se importan las primitivas del paquete (`@animate-ui/react/primitives/...`) dentro de nuestros componentes; no se reemplaza el estilo ni los tokens del kit. Primitivas autónomas disponibles sin instalar más: `sidebar`, `tabs`, `tooltip`, `effects/highlight`, `texts/highlight`, `effects/theme-toggler`; las de `base-ui/` y `radix-ui/` (dialog, dropdown-menu, popover, collapsible, accordion, switch, checkbox, radio, toggle) piden además `@base-ui/react` o `radix-ui`, que no están. **Primer uso hecho:** menú lateral con un fondo único que se desliza entre ítems con resorte (rigidez 500, amortiguación 40), recoger en 280 ms con curva (0.77, 0, 0.175, 1) y etiquetas que se desvanecen con 2 px de desenfoque en 140 ms; la moneda del logo recogido ya no deja ver la "k". Medido: el fondo viaja de y=260 a y=426 por el camino y se desvanece al salir; en el celular no hay efecto de hover (táctil). **Pendiente por componente:** tabs/segmentado (indicador deslizante), tooltip (crece con resorte), desplegables y menús, modales y hoja del celular, interruptor y casillas, acordeón/colapsables, botón de colapsar el menú. Regla: la duración y la curva salen de la librería, pero el reducir movimiento y los tokens de color los manda el kit.
   - **Kit → código, bloque 2: estados, campos, pestañas, opciones, desplegables y ventanas (26 dic, sin commit).**
     - **Estados:** `StatusChip` del panel es una píldora sin punto ni ícono con la paleta viva (`estado-*` en `globals.css`): pendiente y stock bajo = aviso; pagado, entregado y disponible = ok; cancelado = error; preparando, enviado y apartado = acción; vendido = neutro. Las vitrinas públicas conservan su chip con ícono. Las pestañas ya no llevan puntito.
     - **Campos:** un solo estilo en `components/ui/camposKora.ts` (40 px, radio 12, línea fuerte; hover oscurece el borde, foco lo pone violeta sin resplandor, error rojo, desactivado superficie 2). Lo usan `Field`, `Textarea`, `CampoBusqueda`, `ListaDesplegable` (variantes `panel`, `campo`, `compacto` 32 px y `pildora`), `campos.tsx`, `VentanaConBoton` y el editor de variantes; no queda ningún `border-borde-campo` en el panel. Medido en claro y oscuro: 40 px, radio 12, borde `rgb(214,214,221)`, hover `rgb(138,148,157)`, foco `rgb(91,61,245)`, sin sombra ni contorno.
     - **Pestañas:** `Pestanas` (segmentado, filtros por estado) y `PestanasLinea` (secciones, línea de 2 px) usan `Highlight` de Animate UI y se mueven al tocar, sin esperar al servidor. Nuevo `Segmentado` (radios de verdad) para "Lo compré / Lo preparo yo" y "Cada una / Un total". Los filtros de producto son la píldora del kit.
     - **Opciones:** `Interruptor` 42×24 con pulgar de 20 px y rebote; `OpcionCheck` y `OpcionRadio` con casilla de 20 px y fondo violeta suave al elegir. Sin dependencias nuevas (los de Animate piden `radix-ui` o `@base-ui/react`).
     - **Desplegables y menús:** `ListaDesplegable` y `MenuAcciones` entran y salen (140–160 ms, 4–8 px, interrumpibles) con `motion`; el tooltip del menú recogido crece desde 0.7 con resorte.
     - **Ventanas:** `<dialog>` nativo con `.modal-kora` / `.hoja-kora` en `globals.css` (entra subiendo 8 px y creciendo de .96 a 1 en 180 ms; la hoja del celular sube en 260 ms; el fondo se desvanece y también al cerrar). Aplicado a `Ventana`, `VentanaConBoton`, `Confirmar`, `Gastos` (registrar gasto), `ReciboVenta` y `HojaInferior`. **Corregido:** en oscuro el fondo de esas ventanas era un velo claro (`teal-oscuro` al 40 %); ahora es negro al 40 %.
     - **Reducir movimiento:** `ProveedorMovimiento` (`MotionConfig reducedMotion="user"`) en el layout raíz y `@media (prefers-reduced-motion)` para las ventanas.
     - **Bloque 3 (27 dic, sin commit): tarjetas, listas, tablas y avisos.** `Card` (el aviso y el error usan los tonos `estado-*`; la interactiva sube el borde y levanta una sombra de menú al pasar el cursor, y se hunde un poco al pulsar), `TarjetaStat` (cuadrito de ícono en tono de estado, 40 px), `EncabezadoTarjeta`, `TablaKora` (encabezado sobre superficie, fila con hover superficie 2 y pulsado superficie 3) y la tarjeta de enlaces de Ajustes siguen el kit. `Aviso` tiene cuatro tonos (`info` gris, `ok`, `alerta` ámbar, `error`) sin borde. `Toast` es la barra invertida del kit con chapa de ícono del tono. Los bloques de Ajustes ya no llevan el puntito de color. Barrido mecánico en todo el panel (no en landing, tienda pública, Marketplace ni login): `bg-lima/turquesa/celeste/violeta-2..6` y sus `dark:` pasaron a `bg-estado-*-fondo text-estado-*-texto`, `bg-chip-*` también, y `hover-claro`/`gris-50`/`gris-100` a `superficie-2`/`superficie-3`. Corregido: en Productos, el precio de un producto con variantes ("$4.00 – $4.50") se montaba sobre la ganancia (columna de precio de 7 rem a 9.5 rem).
     - **Falta:** la fila de lista del kit (foto, título, detalle y monto) como pieza compartida: hoy cada lista tiene su propio marcado; los chips de categoría y el campo de monto de "Registrar gasto" (estilo propio, con aro grueso); el resto de ventanas de la tienda pública.
- **Base de datos:** no.
- **Listo cuando:** `/marca` muestra el sistema nuevo y cualquier pantalla puede heredarlo sin tocar colores sueltos. Las reglas de color del lint se actualizan a la marca nueva.
- **Depende de ti:** elegir dirección. Es el punto con mayor riesgo de atasco.

### Plan 2. Pantallas de lanzamiento (XL, se parte en subplanes)
Un subplan por pantalla. Cada uno: revisar usabilidad y escenarios, rediseñar con la marca nueva, textos neutros, empty states, versión celular, y espacio para Kori (plan 3).

| Subplan | Pantalla | Lo principal que se va a tratar | Tamaño |
|---|---|---|---|
| 2a | **Inicio** | Que diga qué hacer hoy, con pocas cifras y claras. Hoy se ve de juguete. Aclarar el "2" de Pedidos y el gráfico por semana (hallazgo 49). En celular, las cifras en rejilla de 2 por fila y el título sin cortarse (53) y sumar "Hoy" y "Mes pasado" al selector de periodo (68). | M |
| 2b | **Vender** | Venta en dos o tres toques, cobro claro, caja, cambios y variantes. Es el corazón del POS. | L |
| 2c | **Inventario** (hoy Productos) | Stock primero, rotación, quiebres, pérdidas, variantes, costos. Hoy se ve falso. Ponerle título a la columna de números (hallazgo 50). En celular, bajar las tarjetas de resumen para que la lista aparezca antes y quitar la superposición de la mascota (73). En Nuevo producto, mostrar el costo solo cuando se pida y el margen junto al precio (71). | L |
| 2d | **Pedidos** | Estados claros, filtros, cobro y envío. Conservar la lista de pasos. Plegar el formulario de envío cuando la venta fue en persona, ordenar el encabezado y dejar un solo lugar para registrar el pago (71, 74). | M |
| 2e | **Clientes** | Ficha, historial, deudas, mensaje por WhatsApp. Dejar claro qué significa el número grande de cada fila (75). | M |
| 2f | **Movimientos** | Que se entienda. Empezar por la pregunta "¿qué necesita saber el dueño?". Arreglar el contraste de las cifras y decidir cuál es "el" número de cómo voy (hallazgos 44 y 46). En celular, filtros plegados y el resumen arriba de la lista (71). | L |
| 2g | **Balance** | Es la pantalla más difícil de entender. Hoy usa lenguaje contable. Antes de diseñar, decidir qué vocabulario se usa. Revisar qué pasa con una deuda sin cuenta de destino (hallazgo 48, ya aclarado) y la repetición de "Poner lo que tengo hoy" (47). El modal de deuda es largo y tiene tres tipos parecidos (67). | L |
| 2h | **Configuración** | Más ordenada y menos aburrida. Un solo título y que las pestañas no escondan Pagos y Envíos (77). | S |

- **Orden sugerido:** 2a, 2b, 2c, 2d, 2e, 2f y 2g, 2h. Movimientos y Balance van juntos, porque se explican uno al otro.
- **Para 2f y 2g:** primero un mockup en HTML con dos o tres versiones y casos concretos (negocio que vende ropa, negocio que prepara comida, un día sin ventas, una deuda grande). Una decisión de fondo para las dos: **un solo número principal para "¿cómo voy?"**, que se llame igual en Inicio, Movimientos y Balance, y que los demás se expliquen a partir de ese.
- **Base de datos:** por lo general no. Si alguna pantalla necesita un campo, te lo describo y lo corres tú.

#### Referencia del Inventario: lo que debe cubrir un sistema completo (31 dic)

Lista que Melissa pasó como referencia para el módulo. Aún no está decidido qué entra al lanzamiento; la pregunta abierta es si las sucursales entran o van después.

1. **Catálogo con variantes.** Un mismo producto con varias combinaciones (ej. modelo de teléfono × color × material); cada combinación es su propio SKU con código de barras. *Existe:* cada variante es una fila propia con su código propio (SKU) y su código de barras (agregado el 31 dic; antes solo se pedían en productos sin variantes). Si esto está mal, todo lo demás falla.
2. **Stock por sucursal y bodega**, en tiempo real; cada venta resta de donde se hizo. *No existe* (hoy hay una sola cantidad por producto). Cambio grande en la base: afecta venta, tienda en línea y pedidos.
3. **Traslados entre sucursales**, con estado «en tránsito» hasta que la reciben y confirman. *No existe.* Depende del punto 2.
4. **Quiebres de stock.** Mínimo por producto (punto de reorden) y alerta al bajar de ahí. Mostrar **cuántos días de venta quedan** (vendes 3 al día, hay 9 → 3 días) y qué productos llevan semanas sin moverse (capital atorado). *No existe.* Es el candidato a primero porque no necesita sucursales.
5. **Compras a proveedores.** Órdenes de compra, recepción de mercadería (a veces llega incompleta) y costo por unidad por pedido, porque el costo cambia y de ahí sale el margen real. *No existe como orden de compra* (hoy el costo se anota en la ficha y en Mis materiales).
6. **Conteo físico y ajustes.** Conteos periódicos contra el sistema; ajustes con motivo (merma, robo, daño, garantía). Devoluciones y cambios que reingresan o se descartan a propósito. *Hay devolución de pedidos (dinero); falta revisar si reingresa al stock y los ajustes con motivo.*
7. **Ventas y caja.** Punto de venta rápido con lector de código de barras, ventas por sucursal y por vendedor, cierre de caja. *Vender existe; por sucursal y por vendedor, y el cierre de caja, por revisar.*
8. **Reportes.** Lo más vendido, margen por producto, stock valorizado, comparación entre sucursales.
9. **Extras para electrónicos:** número de serie o IMEI por unidad (garantías) y control de productos de alto valor y de rápida obsolescencia (un modelo viejo pierde precio rápido). *No existe.*
10. **Un solo stock para tienda en línea y local**, para no vender por Instagram lo que ya se vendió en el local. *Ya existe* mientras haya una sola ubicación; con sucursales habría que decidir de cuál sale lo que se vende en línea.

### Plan 3. Kori en cada módulo (M)
**Hallazgo 76:** hoy las sugerencias de la página de Kori son generales y el titular se lee poco.
**Para qué:** molestia 41. Hoy hay una burbuja flotante y una página de chat (`/asistente`).
1. **Diseñar** el patrón: ícono por módulo, dónde vive en celular y escritorio, qué muestra al abrir (sugerencias propias del módulo), qué puede hacer sin salir.
2. **Contexto por módulo:** que Kori sepa en qué pantalla está (Vender, Inventario, etc.) y ofrezca acciones de esa pantalla. Reutilizar `features/assistant` y sus intenciones.
3. **Página propia de Kori** para conversar en general.
- **Depende de:** plan 1 (cómo se ve) y de que existan las pantallas. Se puede empezar el diseño en paralelo a 2a.
- **Cuidado:** los montos los calcula el código, nunca la IA (regla existente).
- **Base de datos:** probablemente no.

### Plan 4. Tienda en línea (L)
**Para qué:** molestia 19, y lo primero de la lista de lanzamiento. Hoy se ve falsa y se puede personalizar poco.
1. **Diagnóstico** frente a Shopify: qué se puede personalizar (colores, banner, secciones, orden, tipografía, tema).
2. **Revisar si quedan efectos festivos.** `FEATURES.md` habla de cinta animada, sombra dura y confeti, pero en las capturas la tienda se ve limpia (hallazgo 58). Primero verificar en el código qué hay, y luego bajar o dejar opcional lo que sobre.
3. **Opciones de personalización:** plantillas, secciones (destacados, categorías, texto, redes), estilos de tarjeta.
4. **Celular** como prioridad: bajar los dos selectores de ancho completo y acortar el pie, que ocupa un tercio de la página (hallazgo 78).
5. **Que se vea llena y creíble:** el banner vacío es un rectángulo plano, el logo es una inicial, y "Envío desde…" se repite en cada tarjeta (hallazgo 57). Las cuatro tarjetas "Así de fácil" de la página de producto ocupan mucho y son genéricas (59).
6. **Tipo de negocio:** para servicios, una vitrina de catálogo sin carrito.
7. **Ocultar el Marketplace** (hallazgo 79) en los tres sitios: el enlace del menú lateral, el interruptor "Aparecer en el Marketplace" de Ajustes → Tienda en línea y la tarjeta de la landing. El código y los datos se quedan.
- **Base de datos:** probablemente sí (guardar la configuración de la vitrina). Te describo la migración antes de tocar nada.
- **Decisión pendiente:** cuánto de Shopify copiar y cuánto limitar para que siga siendo fácil.

### Plan 5. Voz y textos neutros (S a M)
**Para qué:** molestia 40 y el principio de expansión.
- Pasar los textos de la app de voseo a tú, sin modismos locales. La regla del lint ya señala el voseo.
- Buscar los modismos locales en los textos (`src/lib/textos/`) y hacer una lista. Definir qué se mantiene.
- Hacerlo **junto con cada pantalla** del plan 2, o en una pasada al final. Con la estrategia A conviene una sola pasada antes del plan 2.
- **Base de datos:** no.

### Plan 6. Sin conexión (PWA) (L)
**Para qué:** vender y ver el inventario sin internet.
1. Diseñar qué se guarda en el dispositivo (productos, precios, stock) y cómo se vuelve a sincronizar.
2. Instalar como PWA (ícono, pantalla completa).
3. **Cola de ventas** hechas sin conexión y reglas para los conflictos (stock que ya no está, por ejemplo).
- **Riesgo alto:** la sincronización de stock y dinero. Se necesita una investigación corta antes de comprometerse.
- **Base de datos:** probablemente (ids generados en el dispositivo, marcas de sincronización).
- **Para el lanzamiento:** entra completo (decidido). Por el riesgo, se hace la investigación corta primero y se diseña con las pantallas de Vender e Inventario ya rediseñadas, para no hacerlo dos veces. Va después de 2b y 2c.

### Plan 7. Landing, login y contenido (L)
**Para qué:** molestias 6, 8, 21, 22, 38 y 39, y todo lo de SEO.
1. **Mensaje nuevo:** un sistema para todo tu negocio. Hoy el hero dice "tu tienda en línea y tus cuentas claras" (hallazgo 62).
2. **Bajar la cantidad de efectos** y acercarla a la marca nueva. Rehacer la sección "cómo funciona" con la interfaz real: hoy muestra pestañas y una sección "Dinero" que no existen en el panel, y una tienda de ejemplo más cuidada que la real (hallazgo 64). Conviene hacerla cuando los módulos del plan 2 estén listos.
3. **Registro y login** (hallazgos 65 y 60): quitar el recuadro de foco sobre el título del registro (arreglo chico), bajar los círculos decorativos y preparar la transición al panel. Login más sobrio. Los "demasiados efectos" no se ven en una captura quieta (hallazgo 60): hay que grabar un video del login y de la landing para evaluarlos.
4. **SEO y preguntas frecuentes.**
5. **Contenido:** "Aprende con Kora" (blog), y páginas "Kora para tu negocio" (ropa, comida, manualidades, servicios).
- **Depende de:** plan 1, y de que el panel tenga pantallas reales para mostrar (plan 2).
- **Base de datos:** no, salvo el blog si se guarda ahí.

### Plan 8. Cobros con tarjeta y planes (XL, en dos partes)
**Para qué:** molestias 23 y 30.

**8a. Dejarlo listo para mostrar (M, antes del lanzamiento).** Sin cobrar de verdad.
1. **Investigar** (no código): Wompi, N1co y Pagadito. Comisión, cuánto tarda cada liquidación, requisitos para abrir cuenta como plataforma, si permiten pagar a terceros (los negocios). Puede pesar lo legal.
2. **Diseñar el flujo completo:** el negocio registra su cuenta, el cliente paga con tarjeta, la comisión se descuenta, la liquidación llega a la cuenta. Con pantallas reales y datos de ejemplo.
3. **Pantallas listas** en el panel (cuenta para recibir pagos, liquidaciones en Movimientos y Balance) y en el checkout de la tienda, marcadas como "próximamente" o en modo de prueba. Hoy la tarjeta ya aparece como "Próximamente".
4. **Un documento corto para los proveedores** (qué es Kora, cuántos negocios, el flujo propuesto, el volumen esperado) y una demo que se pueda enseñar.
5. **Planes:** primero precios, luego qué incluye cada uno.
- **Base de datos:** solo si las pantallas necesitan guardar la cuenta del negocio. Te describo la migración antes.
- **Listo cuando:** se puede enseñar a un proveedor el recorrido completo, y se sabe qué falta técnicamente.

**8b. Integrar (XL, después de hablar con el proveedor).**
- Elegir el modelo: cada negocio con su cuenta, o Kora recibe y liquida.
- Integración real, liquidaciones, cobro de la suscripción de los planes.
- **Base de datos:** sí, bastante (cuentas de pago, liquidaciones, suscripciones).
- No se planifica en detalle hasta hablar con el proveedor.

### Plan 9. Después del lanzamiento
Marketplace (rediseño, márgenes, celular, ajustes), cobros con tarjeta reales (8b), facturación (investigar primero), proveedores, equipo con roles finos, reportes con IA, Kori por WhatsApp, paquetera integrada.
- **Marketplace oculto al lanzar (decidido).** Cuando vuelva, también hay que arreglar lo que se vio: densidad y fotos que no corresponden (hallazgo 61). Hay que ocultarlo en la navegación, en los enlaces de la vitrina que llevan a él (por ejemplo "Aparecer en el Marketplace" en Ajustes) y en lo que lo menciona en la landing. Las rutas se pueden dejar sin enlazar. No se borra código.

### Plan 10. Presentación a proveedores y al Ministerio de Economía (S, en paralelo)
**Para qué:** que el producto se pueda explicar y enseñar a gente de fuera.
- Una demo con datos de ejemplo creíbles para un negocio de retail y otro de comida. `pnpm semilla` ya existe, pero sus fotos no tienen que ver con los productos (hallazgo 51): hay que rehacerlas con fotos que correspondan. Sirve también para juzgar el diseño de Productos y de la tienda sin ruido. Hoy la semilla no crea pedidos, gastos ni deudas, y para una demo hacen falta.
- Un resumen del producto en una página (sale de `VISION.md`).
- Los datos que suelen pedir: a quién ayuda, cuántos negocios, el problema que resuelve, el modelo de ingresos. Lo que no sepamos se deja como pregunta.
- **Depende de:** el plan 0 (mensaje claro) y de que las pantallas del plan 2 estén listas. Se prepara al final de cada módulo, no al final de todo.

## Cómo se cubren las molestias

| Molestias | Plan |
|---|---|
| 1, 2, 3, 4, 5, 13 | 1 |
| 10 | 2a |
| 11 | 2b |
| 12 | 1 (los empty states) y todos los de 2 |
| 14 | 2c |
| 15 | 2d |
| 16 | 2e |
| 17 | 2f y 2g |
| 18 | 2h |
| 19 | 4 |
| 20 | 9 |
| 21, 22, 6, 8, 35, 38, 39, 32, 33, 34 | 7 |
| 7, 9 | 0 y las preguntas abiertas de VISION |
| 23, 30 | 8 |
| 24, 25, 26, 27, 28, 31 | Ya existen en buena parte. Lo que falta se decide pantalla por pantalla en el plan 2 y en el 9. |
| 29 | 6 |
| 36, 37 | 0 |
| 44, 45 | 1 (paso 4) |
| 52 | 1 (paso 5) |
| 53 | 2a |
| 54 | 1 (paso 8) y cada pantalla de 2 |
| 55 | 1 (paso 7) |
| 56 | 1 (paso 6), 4 y 7 |
| 57, 59 | 4 (57 también en 0 por el texto del pie) |
| 58 | 0 y 4 |
| 60 | 7 |
| 62, 64 | 7 |
| 63 | 1 (paso 7) |
| 65 | 7 (el recuadro de foco se puede arreglar antes) |
| 66 | 1 (paso 4) |
| 67 | 2g |
| 68 | 2a |
| 69, 70 | 1 (paso 9) |
| 71 | 2c, 2d, 2f |
| 72 | 1 (paso 4) |
| 73 | 2c |
| 74 | 2d |
| 75 | 2e |
| 76 | 3 |
| 77 | 2h |
| 78 | 4 |
| 61 | 9 |
| 79 | 4 (ocultar el Marketplace: menú, interruptor de Ajustes y landing) |
| 80 | 7 |
| 81 | 7 (decidir lista de espera o registro abierto) |
| 82 | 1 (paso 8, plantilla de estados vacíos), 2f |
| 83 | 1 (paso 4), 2g |
| 84 | 2a |
| 85 | 2h |
| 86 | 4 (paso 3, opciones de personalización) |
| 87 | 1 (paso 4), 4, 5 (datos por país) |
| 88 | 8a |
| 89 | 1 (paso 4) |
| 90 | 2h |
| 91 | 2d |
| 92 | 2e |
| 93 | 7 (ver los efectos tú misma en tu navegador antes de decidir qué bajar) |
| 46 | 2f y 2g (un solo número principal), 2a |
| 47, 48 | 2g |
| 49 | 2a |
| 50 | 2c |
| 51 | 10 (y se usa ya para el diagnóstico del plan 1) |
| 40 | 5 |
| 41 | 3 |
| 42 | Orden del plan 2 |
| 43 | 8 |

## Orden de trabajo con la estrategia B

| Paso | Qué | Plan |
|---|---|---|
| 1 | Documentos al día y mensaje | 0 |
| 2 | Marca mínima: diagnóstico y tres direcciones probadas en Inicio y Vender | 1 |
| 3 | Elegir dirección y aplicar a los fundamentos | 1 |
| 4 | **Inicio** | 2a |
| 5 | **Vender** (con Kori de Vender y textos neutros) | 2b, 3, 5 |
| 6 | **Inventario** | 2c, 3, 5 |
| 7 | **PWA:** vender e inventario sin conexión | 6 |
| 8 | **Pedidos** y **Clientes** | 2d, 2e, 3, 5 |
| 9 | **Movimientos y Balance** (juntos) | 2f, 2g, 3, 5 |
| 10 | **Tienda en línea** y ocultar el Marketplace | 4, 9 |
| 11 | **Configuración** | 2h |
| 12 | **Landing y login** con el producto ya real | 7 |
| 13 | **Cobros: dejarlo listo y hablar con proveedores** | 8a |
| 14 | **Presentación** (en paralelo desde el paso 4) | 10 |

Notas:
- Los pasos 10 y 12 se podrían adelantar si hace falta una landing nueva pronto, porque la tienda es lo primero de la lista de lanzamiento.
- Cada módulo se cierra con capturas (`pnpm capturas`) en celular y escritorio, y con Kori de ayuda en esa pantalla.
- Si en el paso 3 la marca cambia mucho, los módulos ya cerrados se ajustan por componentes, no se rehacen.

## Qué sigue

1. **Plan 0:** actualizar documentos. Es lo único que no depende de decisiones tuyas.
2. **Plan 1, diagnóstico:** tomar capturas de las pantallas clave y escribir por qué se ven de juguete. Con eso se arman las tres direcciones.

- **Inventario · agregar producto, parte 1 (30 dic, sin commit):** mockup aprobado en `scratchpad/producto-nuevo`. Construido: ficha en secciones (`SeccionFicha`), variantes con interruptor, barra de guardar con estado, «Más formas de agregar» en la lista, textos «Varios productos al mismo tiempo» e «Importar desde Excel», selector de categoría que se apila en la columna angosta. Arreglado: el botón «Sacar foto» salía blanco en oscuro. **Parte 2, necesita base (SQL lo corre ella):** `producto.incluye_iva`, visibilidad por producto en la tienda, `sku`, umbral de pocas unidades, escáner de código de barras en el celular (el campo `codigo_barras` ya existe). Servicios: pendiente, con su propio flujo.
- **Inventario · agregar producto, parte 2 (30 dic, sin commit):** hecho el código propio (SKU), el código de barras (campo, aviso si ya lo usa otro producto, cámara en celulares con `BarcodeDetector`; en Safari de iPhone no aparece y se escribe) y el interruptor «El precio incluye IVA». **SQL que corre ella:** `alter table public.producto add column if not exists sku text check (sku is null or char_length(sku) <= 40), add column if not exists incluye_iva boolean not null default false;` (sin esto, el SKU y el IVA no se guardan; crear un producto sin llenarlos sigue funcionando). **Sacado de esta parte:** «Mostrar en mi tienda» por producto (hay que filtrar en `vitrina_productos`, `explorar_productos`, `explorar_promociones`, `explorar_categorias`, `explorar_grupos`, `explorar_tiendas`, `sitemap_productos`, `comprar_carrito_vitrina`, `apartar_desde_vitrina`, `promociones_de_vitrina`, `promociones_vitrina`, `vitrina_apartado`, `pedir_aviso_stock`) y el umbral de pocas unidades por producto (hoy es uno por negocio: `negocio.umbralPocoStock`; se retoma con quiebres).
- **Inventario · agregar producto, parte 3 (30 dic, sin commit):** «Kori propone, tú decides»: cartel «Esto es lo que veo» con «Todo bien» / «Quitar propuestas» y aviso de lo que no se vio; marcas de Kori en violeta suave. Celular: secciones plegables con resumen (`SeccionFicha`, solo con `resumen`), barra de guardar de una fila (sin «Cancelar»). **Pendiente de esta parte:** botón flotante de Kori por módulo (asistente de ayuda en cada pantalla, es una pieza aparte), plegar «¿Cuánto te costó?» en el celular, estados (guardado, errores por sección, sin conexión, primer producto, producto «completo»), «Mostrar en mi tienda» por producto (SQL).
- **Inventario · agregar producto, parte 4 (30 dic, sin commit):** estados construidos: aviso de guardado con acciones y lo que falta (`BannerCreado`), resumen de errores, «Ya tienes…» al repetir un nombre (con `sumarAlQueYaTengo`), sin internet (`useEnLinea`), foto ilegible (otra foto / llenarlo yo), primer producto. **No hecho:** guardar sin internet para subir después (no hay PWA ni service worker todavía; hoy se avisa y se espera la conexión), el cartel de «foto ilegible» no se probó en el navegador (no hay cómo forzarlo), plegar «¿Cuánto te costó?» en el celular, botón de Kori por módulo, «Mostrar en mi tienda» (SQL).
- **Inventario · agregar producto, parte 5 (30 dic, sin commit):** «¿Cuánto te costó?» se pliega en el celular (resumen de una línea). Columna derecha de la ficha: «Tienda en línea» (interruptor Mostrar en mi tienda, enlace del producto con Copiar, Ver en mi tienda), «Aparecer en Google» (vista previa, título y descripción editables con contador, «Usar el de siempre») y «Así se verá» (tarjeta en vivo). Código en `fichaTienda.ts`, `repositorioFichaTienda.ts`, `PanelTienda.tsx`. **Necesita el SQL de ella** (columnas `visible_en_tienda boolean not null default true`, `seo_titulo` ≤70, `seo_descripcion` ≤160 en `producto`; filtro `visible_en_tienda` en las 13 funciones públicas que leen producto; `vitrina_productos` devuelve `seo_titulo`/`seo_descripcion`). Mientras no lo corra, el interruptor y el SEO no guardan nada y la ficha funciona igual. **Sin construir:** Etiquetas, Proveedor, Programar publicación, Destacar en el inicio, Vender en caja. **Pendiente de revisar contra el mockup:** Varios productos (`/productos/lote`: falta la cuadrícula con categoría/precio general y fotos dudosas) e Importar (hay pasos y columnas, pero la plantilla es CSV y el mockup pedía Excel .xlsx; falta el resumen «Importar N productos» y «Actualizar los que ya existen (mismo SKU)»).
- **Inventario · agregar producto, parte 6 (30 dic, sin commit):** SQL de «Mostrar en mi tienda» y Google corrido y probado (ocultar → 404 en la ficha pública y fuera del mapa del sitio; título y descripción propios salen en la pestaña). **Importar:** plantilla de Excel real (`public/plantilla-productos.xlsx`, con los mismos nombres de columna que usa la app; el CSV viejo se quitó porque su columna «estado» no se reconocía) y prueba que el propio importador la lee entera (`plantilla.test.ts`). **Varios productos:** lo de «para todos» (precio, categoría, condición y Mostrar en mi tienda) sube arriba de la lista, cada fila lleva «Listo» o «Falta el nombre/precio», un resumen «N listos · M por revisar» y la categoría se ve completa. Crear con la tienda apagada deja los productos ocultos. **Sin hacer:** «Actualizar los que ya existen (mismo SKU)» en Importar (el importador no lee SKU), foto borrosa marcada en Varios productos.
- **Inventario · importar desde Excel (31 dic, sin commit):** plantilla con «Código propio» y «Código de barras»; paso 1 = plantilla + paso 2 = subir archivo; «Reconocí estas columnas» con ejemplos; vista previa compacta con estado por fila; resumen y casilla «Actualizar los que ya existen» (por código propio; no toca cantidad ni costo). Probado de punta a punta en el Café (crear, actualizar, duplicados, código en uso). Queda: foto borrosa en Varios productos, códigos por variante en Varios productos, revisar la importación en el celular con un archivo real.
- **Inventario · categorías propias (1 ene 2027, sin commit):** decididas las 5: selector mixto (fichitas hasta 8, campo con lista después), Administrar = lista ordenable, el vínculo con Explorar se guarda pero NO se muestra hasta que Explorar abra (1 ene: lo pidió así), una categoría por producto, al borrar con productos se pregunta a dónde pasan. Código hecho (`src/features/categories/`, selector, ficha, lote, importador con «Categorías del archivo», Kori, tienda pública). **Falta:** que Melissa corra el SQL de `categoria` (tabla, `producto.categoria_id`, triggers, datos de los negocios actuales, `negocio.rubro`, `vitrina_categorias`), probar de punta a punta con Playwright (crear, asignar, importar con «Protectores», Administrar, chips de la tienda) y revisar la pantalla en celular.
