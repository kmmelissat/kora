# Crear un producto: lo pedido, lo decidido y lo que falta

Para retomar en otra sesión. Resume el rediseño de **Nuevo producto** (`/productos/nuevo`, que también sirve para editar), **Varias fotos a la vez** (`/productos/lote`), **Importar** (`/productos/importar`) y **Mis materiales** (`/productos/materiales`). **Empezá por la tercera ronda**: es el estado actual; lo anterior es historia (lo que cambió después está marcado ahí).

## Lo que se pidió

**Objetivo:** crear un producto tiene que ser súper fácil y ligero. La persona elige una foto o varias y Kori le arma todo. Tiene que entender desde el inicio qué hacer, sin perderse en pasos.

Reglas de trabajo que salieron en la conversación:

- **Usar los componentes que ya hay** (`Card`, `estiloCard`, `EncabezadoTarjeta`, `Ventana`, `OpcionRadio`, `Aviso`, `BotonKora`…). No armar tarjetas ni campos con clases sueltas.
- **La ficha del producto** se veía fea; tiene que verse como la tarjeta de la vitrina y ser donde se escribe lo principal.
- **Costos:** son lo importante. Hay que cubrir todos estos casos para que la gente sepa cuánto ganó de verdad:
  - Quien revende y compra: costo por pieza.
  - Quien compra un lote con envío, importación y otros gastos que no son por producto, sino de toda la compra.
  - Quien produce (por ejemplo pasteles): la harina se usa en varias cosas, así que el costo no es de un solo producto.
- Quitar el encabezado y las migas de estas pantallas: el título y la flecha de volver van en la barra de arriba.
- Los mockups se hacen como HTML temporal, no como Artifact. Los textos dicen "dinero", nunca "plata".
- No se crean migraciones: si hace falta un cambio de base, se describe qué debe hacer y la persona lo corre.

## Cómo se pensó

1. **Una sola pantalla, sin pasos.** La ficha del producto *es* el formulario. Se llena sola cuando Kori lee la foto, y lo opcional son botones «+» que se abren solo si hace falta. Probamos una versión por pasos y se sentía que uno se perdía.
2. **El costo es una línea de la ficha** («¿Cuánto te costó?») que abre una sola pregunta con respuestas en palabras normales, en vez de cinco campos contables.
3. **Regla para explicar los costos:** lo que sabés cuánto fue a cada producto va al producto; lo que no se puede asignar (gas, luz, bolsas) va a **gastos del negocio** y baja la ganancia del mes. Esa capa de gastos ya existe en Movimientos y en Balance.

## Lo que ya está hecho

**Parte 1: la pantalla** (`NuevoProductoForm.tsx`, `BloqueForm.tsx`)
- A la izquierda la ficha: foto con Kori, nombre, precio y la línea de costo. Debajo, «Varias fotos a la vez» e «Importar».
- A la derecha: categoría, cantidad, descripción, y los botones «+ Marca y detalles» y «+ Envío, importación y otros costos» (con variantes). Las variantes dejaron de ser un botón «+» en la tercera ronda.
- «¿Con qué cuenta pagaste?» solo aparece cuando ya hay un costo (o hay variantes).
- La barra de guardar es una tarjeta flotante (`BarraFormulario.tsx`), no una franja pegada al borde. Cambia también en las demás pantallas que la usan.
- El título («Nuevo producto» y «Varias fotos a la vez») y la flecha de volver están en `BarraArriba.tsx` (mapa `TITULO_DE_SUBPANTALLA`); `Migas.tsx` no las muestra en esas rutas.

**Parte 2: la línea de costo** (`CostoDeLaFicha.tsx`)
- Abre una ventana con tres formas de contarlo: *cada una me costó*, *pagué un total por todas* (se divide entre las unidades) y *lo hago yo, por tanda* (ingredientes, tiempo y otros ÷ lo que rinde).
- Muestra el costo por unidad, la ganancia, el margen y el precio sugerido con su botón «Usar este precio».
- Todo termina en los mismos campos ocultos por rubro (`compra`, `envio`, `importacion`, `mano_obra`, `otro`) que ya leía el servidor. **No hubo cambios en el servidor ni en la base.**
- La cuenta está en `costosPorUnidad` (`src/domain/costos.ts`), con pruebas.
- Con variantes, el costo de compra va en cada variante y los compartidos en su bloque.

**Parte 3: varias fotos** (`LoteForm.tsx`, `actions/lote.ts`)
- Kori lee cada foto apenas se sube y pone el nombre. Cada pieza lleva su precio y sus unidades.
- «¿Pagaste todo junto?»: productos, envío, importación y otros se anotan una vez y se reparten entre las piezas **por unidades o por valor** (`repartirCostosDeLote` y `gananciaDeLote` en `src/domain/costos.ts`, sin perder un centavo). En Movimientos queda una sola salida de dinero.
- ~~Aviso en Nuevo producto que ofrecía pasar a este flujo con las fotos~~ (quitado en la tercera ronda; `/productos/lote?fotos=…` sigue aceptando fotos validadas con `esRutaFoto`).

Además se actualizó `docs/FEATURES.md`.

## Segunda ronda (21 dic)

- **Sin barra flotante.** Los botones de guardar van al final de la ficha (debajo, a la izquierda en pantalla ancha; al final de todo en la angosta). `BarraFormulario.tsx` y `PanelContenido.tsx` volvieron a como estaban para las demás pantallas.
- **Modal de costo rehecho** (`CostoDeLaFicha.tsx`): tres pestañas cortas (*Cada una*, *Un total*, *Lo hago yo*), el resultado y «Listo» quedan fijos abajo, y la tanda ahora se cuenta con **materiales** (nombre, cuánto se usa, y su unidad y precio si es nuevo; si ya existe se usa el de Mis materiales). Cantidades como `1/4` o `0,5`.
- **Mis materiales** (`/productos/materiales`): ver, agregar, cambiar precio y borrar (si ninguna receta lo usa). Cambiar un precio recalcula el costo de compra de los productos que lo usan. Código: `repositorioMateriales.ts`, `receta.ts`, `actions/materiales.ts`, `ui/MaterialesLista.tsx`. Solo para quien produce; el enlace está en Productos.
- **Categoría por pieza** en Varias fotos: Kori propone una por foto; hay una general para las que no tengan.
- Se borró `VistaPreviaProducto.tsx`. Se quitó el texto de ayuda bajo la categoría.

### SQL que debe correr la persona (no hay migración en el repo)

- Tabla `material`: `id uuid pk`, `negocio_id` → `negocio` (cascade), `nombre text` (1–80), `unidad text` (1–20), `precio numeric(10,2) >= 0`, `creado_en timestamptz`; único `(negocio_id, nombre)`.
- Tabla `receta_material`: `id uuid pk`, `producto_id` → `producto` (cascade), `negocio_id` → `negocio` (cascade), `material_id` → `material` (**restrict**), `cantidad numeric(12,3) > 0`; único `(producto_id, material_id)`; índice en `material_id`.
- `producto.rinde integer` (1–100000, nulo).
- RLS en las dos tablas nuevas igual que `costo_producto`: `for all` con `puede_gestionar(negocio_id)` y `select` también con `puede_gestionar`.
- Después: `pnpm esquema` y regenerar `database.types.ts` (hoy tiene esas tablas escritas a mano).

## Tercera ronda (21 dic): un camino por escenario

**Idea:** en vez de un solo formulario que lo mezcla todo, cada escenario pide solo lo suyo, incluido el costo. Se eligió así: «Nuevo producto» abre directo el formulario de un producto, y el botón de la lista de Productos abre un modal con los 4 caminos. (Se probó una pantalla de entrada con tarjetas y se descartó: era una pantalla de más.)

| Escenario | Cómo se llega | Pantalla | Cómo se pide el costo |
|---|---|---|---|
| Un producto | `/productos/nuevo` | `NuevoProductoForm.tsx` | Línea «¿Cuánto te costó?» → ventana con *Cada una* / *Un total* / *Lo hago yo* (`CostoDeLaFicha.tsx`) |
| Con opciones (tallas, colores) | Pregunta «¿Viene en tallas, colores o tamaños?» en la ficha | Tarjeta «Sus opciones» (`EditorVariantes.tsx`) | Costo en cada fila de la tabla; fila «Para todas» |
| Algo que preparo yo | `/productos/nuevo?como=preparo` (o un producto que ya tiene receta) | Tarjeta «Lo que lleva» en la columna derecha | Materiales (de Mis materiales) + tiempo + otros ÷ lo que rinde |
| Varios de una misma compra | `/productos/lote` | `LoteForm.tsx` | «¿Cuánto pagaste por todo?»: *No sé*, *Pagué todo junto* (se reparte) o *Cada uno costó distinto* |
| Desde Excel o CSV | `/productos/importar` | `ImportarCsv.tsx`, `PiezasImportar.tsx`, `FotoFila.tsx` | Columna «costo por unidad» del archivo |

### Qué se hizo

- **Modal de caminos** (`MenuNuevoProducto.tsx`): lo usa `productos/page.tsx` (lista con productos y estado vacío). Filas con ícono de color, sin cápsulas con borde; quien produce ve primero «Algo que preparo yo». En el estado vacío el botón usa `conBoton="secundario"` para medir igual que «Importar mi Excel».
- **Un producto:** se quitó la pregunta «¿veo varias fotos?» (`useFichaKori`) y las tarjetas «Varias fotos / Importar» bajo la ficha (`AccionesCargarVarios.tsx`, borrado). El botón de guardar va **justo debajo de la ficha** y queda fijo al bajar (la grilla de `NuevoProductoForm` usa `lg:grid-rows-[auto_1fr]` y la columna derecha ocupa dos filas); en celular va al final.
- **Variantes:** la pregunta está bajo el nombre; con «Sí» sale «Sus opciones». Se quitó el bloque «+ Variantes». `EditorVariantes.tsx` en dos pasos: «1 · ¿En qué cambia?» y «2 · Precio, unidades y costo de cada una», con fila «Para todas» (precio y costo). La etiqueta «Nueva» solo sale si el producto ya tenía variantes. En celular los encabezados se acortan («Cant.»).
- **Receta en línea:** `CostoDeLaFicha` con la opción `enLinea` pinta la tarjeta en pantalla, sin pestañas ni ventana. Materiales en una tabla compacta (material, cuánto usás, costo, quitar); si el material es nuevo, una franja pide «Se compra por» y «Cuesta cada». El resultado y el margen solo salen cuando hay costo. El enlace «Mis materiales» está arriba a la derecha. La «Cantidad» de esa pantalla dice «Cuántas tenés listas ahora». Las recetas con variantes siguen sin existir (no se ofrece la pregunta de opciones en ese modo).
- **Varias fotos:** dos columnas en pantalla ancha (fotos y filas a la izquierda; pago y botón de crear a la derecha, fijos). Una fila compacta por foto (nombre, precio, unidades, categoría y ganancia). Costo distinto por pieza: `repartirCostosDeLote({ propios })` en `domain/costos.ts` (con prueba) y el servidor lee `modo_costo` y `costos` (`actions/lote.ts`). La zona de fotos dice «Subí las fotos de tu compra» (`ZonaFotos` tiene la prop `titulo`).
- **Importar:** pasó a `estiloCard`, píldoras y las escalas actuales (sin `teal`, `chip-*`, `ficha-*`). En celular cada fila muestra un check o una alerta junto al número porque la columna de estado queda fuera de la vista.
- **Mis materiales:** cada material es una fila en una línea (nombre, unidad, precio, Guardar/Borrar) con «Lo usan N productos» debajo; el ancho máximo es `max-w-6xl`.
- **Vocabulario:** en textos visibles no se usa «tanda» (no se dice en El Salvador): se dice «cada vez que lo hacés» o «receta». Los identificadores del código (`tanda`, `modo: "tanda"`, `costoInicial="tanda"`) se quedaron.

### Cómo se revisó (por si hay que repetirlo)

El panel pide sesión y no hay credenciales para capturas automáticas. Se hizo con una página temporal y pública (`src/app/marca/revision-tmp/page.tsx`, porque `/marca` es pública) que dibuja `NuevoProductoForm`, `LoteForm`, `ImportarCsv`, `MaterialesLista` y `MenuNuevoProducto` con datos de prueba, y un script de Playwright (1440 px y 390 px, `fullPage`, midiendo `scrollWidth - innerWidth` para detectar desbordes). En `LoteForm` hay que responder la acción `sugerirFicha` con una respuesta falsa (`text/x-component`) o la página redirige al login. **La página temporal ya se borró; no debe quedar en el repo.** Todavía no se revisaron con datos reales la lista de Productos ni el detalle de un producto.

### Archivos que se tocaron en esta ronda

`MenuNuevoProducto.tsx` (nuevo), `NuevoProductoForm.tsx`, `CostoDeLaFicha.tsx`, `EditorVariantes.tsx`, `LoteForm.tsx`, `ZonaFotos.tsx`, `MaterialesLista.tsx`, `useFichaKori.ts`, `campos.tsx` (`Cantidad` acepta `etiqueta`), `actions/lote.ts`, `actions/nuevo.ts` (destino al guardar), `domain/costos.ts` y su prueba, `features/import/ui/*`, `app/(panel)/productos/page.tsx` y `nuevo/page.tsx`, `lib/textos/productos.ts`. Se borraron `AccionesCargarVarios.tsx` y `VistaPreviaProducto.tsx`.

## Cuarta ronda (23 dic): un solo costo por unidad

Decidido (mockup `costo-unificado.html` en el scratchpad): todo producto termina en *costo por unidad → ganancia y margen*; solo cambia cómo se llega. **Fase 1 hecha:** interruptor «Lo compré / Lo preparo yo» + tarjeta de resumen «Cuánto ganas» (`CostoDeLaFicha.tsx`, ya sin ventana ni pestañas), y «+ Variantes» como botón junto a «+ Marca y detalles» (se quitó la pregunta «¿Viene en tallas…?»).

**Fase 2 hecha (sin migración):**
- **Variantes de lo que se prepara.** Cada variante ya era su propio producto, y cada producto ya tiene su receta (`receta_material.producto_id`), así que **no hizo falta `variante_id`**. Con «+ Variantes» y «Lo preparo yo» la tarjeta de costo pasa a «Receta base: lo que llevan todas» y aparece «Lo que lleva de más cada opción» (`ExtrasPorOpcion.tsx`, con la tabla compartida `TablaMateriales.tsx`). El costo de compra de cada opción = base + extras ÷ lo que rinde (`costoDeOpcion` en `domain/costos.ts`) y se pone solo en su fila. Al guardar (`actions/nuevo.ts`), cada opción guarda su receta completa (base + extras, `recetaDeOpcion` en `receta.ts`), así Mis materiales recalcula su costo. Solo al crear: al editar un grupo de variantes no se editan los extras.
- **Compra de materiales** (Mis materiales → «Anotar una compra de materiales», `CompraDeMateriales` en `MaterialesLista.tsx`, acción `anotarCompraDeMateriales`): usa la misma compra de mercadería de siempre (`anotarCompra`): baja la cuenta, no es gasto, no baja la ganancia.

**Stock de materiales (24 dic):** la existencia de un material **no se guarda: se calcula** = lo comprado (`compra_material.cantidad`) − lo gastado al hacer los productos (unidades de cada producto con receta × lo que lleva ÷ lo que rinde; `existenciaDeMaterial` en `domain/existenciasMateriales.ts`). Se cuenta **al hacer** los productos, no al venderlos, porque lo hecho ya está en el «Inventario a costo» (si no, se contaría dos veces). Solo cuentan los productos creados desde la primera compra anotada de ese material. «Anotar una compra de materiales» ahora lleva líneas (material y cuánto), y el monto es opcional (sin monto = «ya los tenía»). Mis materiales muestra «Tienes X» o «Se acabó», y el Balance suma «Materiales guardados» a los activos (`valorDeMaterialesGuardados`). Código: `repositorioMateriales.ts` (`existenciasDeMateriales`, `registrarCompraDeMateriales`). Pide la tabla `compra_material` (ver abajo). Límite: si se repone un producto con receta, sus unidades nuevas cuentan solo si suben su existencia; no hay merma ni ajuste de materiales.

**Piezas sin costo (24 dic):** en Varias fotos, con «Cada uno costó distinto», la pieza sin su costo muestra «Sin costo» y debajo de la lista un aviso con cuántas faltan. En Importar, cada fila buena sin costo lleva «Sin costo» en su estado y un aviso arriba con el total (también cuando el archivo no trae columna de costo). No bloquea: se crean igual.

**Pendiente:**
- Si lo prepara, el formulario ya no pide «¿Con qué cuenta pagaste?»: el dinero de los materiales sale al anotar su compra en Mis materiales (si no, se contaría dos veces). «Reponer» de un producto con receta todavía lo pide.
- Editar los extras de un grupo de variantes que ya existe.

## Lo que falta o se decidió dejar para después

1. **Mirar con datos reales** (con sesión y `pnpm capturas`): lista de Productos (botón y modal), detalle de un producto, editar un producto con variantes, editar uno con receta, y el flujo completo guardando (nada se guardó de verdad en la revisión).
2. **Pendientes de pulido ya vistos:** en la receta vacía la fila de material muestra un guion suelto en «Costo»; en celular el cuadro del margen (margen, precio sugerido y «Usar este precio») ocupa mucho alto y podría ir en una fila; el campo «Categoría» y otros campos de `campos.tsx` siguen con `rounded-2xl` y colores viejos (`teal-oscuro`), fuera de las reglas de `BRANDING.md`.
3. **Kori que agrupa fotos** (dos fotos del mismo producto): necesita que la IA mire varias imágenes juntas.
4. **Recetas con variantes:** hoy solo productos sueltos.
5. **Redondeo:** un total que no divide exacto se redondea al centavo por unidad.
6. **Color de la línea de costo:** usa el tono limón de `Card` (aviso), no el verde de las fichas.
7. **SQL de materiales:** si todavía no lo corriste, ver la sección «SQL que debe correr la persona» más arriba (tablas `material`, `receta_material`, columna `producto.rinde`, RLS). Esta ronda no pide SQL nuevo.

## Mockups

Quedaron como HTML temporales en el scratchpad de la sesión (pueden haberse borrado):
`crear-por-escenario.html` (los 5 escenarios con su pregunta de costo; es la base de la tercera ronda), `nuevo-producto.html` (tres variantes de la pantalla), `crear-producto-flujo.html` (el flujo por pasos que se descartó) y `una-pantalla.html` (la propuesta elegida, con los casos de costo).
