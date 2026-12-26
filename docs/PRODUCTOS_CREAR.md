# Crear un producto: lo pedido, lo decidido y lo que falta

Para retomar en otra sesión. Resume el rediseño de **Nuevo producto** (`/productos/nuevo`, que también sirve para editar) y de **Varias fotos a la vez** (`/productos/lote`).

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
- A la derecha: categoría, cantidad, descripción, y los botones «+ Variantes», «+ Marca y detalles» y «+ Envío, importación y otros costos».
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
- Desde Nuevo producto, si se suben dos o más fotos, un aviso ofrece pasar a este flujo con esas fotos (`/productos/lote?fotos=…`, validadas con `esRutaFoto`).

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

- **Caminos** (`MenuNuevoProducto.tsx`): el botón «Nuevo producto» de la lista de Productos es un menú con 4 caminos (se probó una pantalla de entrada con tarjetas y se descartó: era una pantalla de más). `/productos/nuevo` sigue abriendo directo el formulario; «Algo que preparo yo» lo abre con `?como=preparo` (`costoInicial`).
- **Se quitó** la pregunta «¿veo varias fotos?» (`useFichaKori`) y las tarjetas «Varias fotos / Importar» bajo la ficha (`AccionesCargarVarios.tsx`).
- **Varias fotos** rehecha en filas compactas, con «¿Cuánto pagaste por todo?».
- **Importar** (`ImportarCsv.tsx`, `PiezasImportar.tsx`, `FotoFila.tsx`): pasa a `estiloCard`, píldoras y las escalas actuales (sin `teal`, `chip-*`, `ficha-*`).
- Mockup: `crear-por-escenario.html` (scratchpad).
- **Variantes:** la pregunta «¿Viene en tallas, colores o tamaños?» está bajo el nombre (dos opciones); con «Sí» sale la tarjeta «Sus opciones» con el editor de siempre. Se quitó el bloque «+ Variantes». Con receta no se ofrece (las recetas con variantes siguen pendientes).
- **Editor de variantes en dos pasos** (`EditorVariantes.tsx`): «1 · ¿En qué cambia?» (opciones con sus valores) y «2 · Precio, unidades y costo de cada una» (la tabla). La tabla trae una fila «Para todas» (precio y costo) que se pone en todas las combinaciones, y sigue agrupada por la primera opción. Estilo pasado a píldoras y escalas actuales.
- **Costo distinto por pieza** (Varias fotos): «¿Cuánto pagaste por todo?» tiene una tercera respuesta, *Cada uno costó distinto*. Cada fila trae «Te costó c/u»; el envío, la importación y otros se siguen repartiendo (por unidades o valor). Dominio: `repartirCostosDeLote({ propios })`; el servidor lee `modo_costo` y `costos` (`actions/lote.ts`). Sin cambios en la base.
- **Receta:** con `?como=preparo` o un producto que ya tiene receta, `CostoDeLaFicha` se pinta en línea (`enLinea`): tarjeta «Lo que lleva» arriba de la columna derecha, sin pestañas ni ventana. El precio y la categoría quedan igual.
- **Falta:** verlo en pantalla con `pnpm capturas` (el panel pide sesión).

## Lo que falta o se decidió dejar para después

1. **Verlo en pantalla** con `pnpm capturas` (con `pnpm dev`): Nuevo producto vacío, con foto, con variantes, editar, el modal de costo en sus tres pestañas, Mis materiales y Varias fotos. Nada de esto se vio en pantalla todavía.
2. **Kori que agrupa fotos** (dos fotos del mismo producto): necesita que la IA mire varias imágenes juntas.
3. **Recetas con variantes:** hoy solo productos sueltos.
4. **Redondeo:** un total que no divide exacto se redondea al centavo por unidad.
5. **Color de la línea de costo:** usa el tono limón de `Card` (aviso), no el verde de las fichas.

## Mockups

Quedaron como HTML temporales en el scratchpad de la sesión (pueden haberse borrado):
`nuevo-producto.html` (tres variantes de la pantalla), `crear-producto-flujo.html` (el flujo por pasos que se descartó) y `una-pantalla.html` (la propuesta elegida, con los casos de costo).
