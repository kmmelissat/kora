# Color y contraste

**Regla aprobada el 26 dic 2026 (paso 4 del plan 1 de [PLANES.md](PLANES.md)).** Solo el cambio 1 de la sección 4 está aplicado en el código. Los demás se aplican en el paso 10, junto con la tipografía y el logo nuevos.

Dirección de marca elegida: **A, sobria tipo iPhone**. Un solo color de acción, el color en el dinero y lima solo en Kori y el logo.

## 1. Qué se midió

Un auditor recorre las pantallas con la cuenta Café de la Abuela, oculta el texto, captura el fondo realmente pintado y mide el contraste de cada texto contra ese fondo. Mínimo AA: 4.5:1 para texto normal y 3:1 para texto grande (24 px o más, o 18.7 px en negrita).

| Qué | Textos medidos | Con contraste insuficiente |
|---|---|---|
| 27 páginas del panel, 4 vistas (celular y escritorio, claro y oscuro) | 5 772 | 187 (3.2 %) |
| 24 modales y menús, 3 vistas | 1 539 | 168 (10.9 %) |

Los modales son la peor parte: 62 de 297 textos fallan en celular oscuro.

**Límites:** el auditor no mide texto con degradado (el título de Kori "¿En qué te ayudo hoy?" sale como falso positivo), ni los estados de hover o foco, ni las páginas públicas, la tienda, el login ni la landing. La ruta `/vender/caja` devuelve 404 con esta cuenta, así que no se midió. La cuenta de prueba no tiene todos los datos posibles.

## 2. Las causas, de más a menos importante

### Causa 1. El modal hereda texto negro (unos 100 fallos)
El elemento `<dialog>` trae por defecto `color: CanvasText`, es decir, negro. Su fondo sí cambia con el tema, pero nadie le dice que use el color de texto del tema. En oscuro: títulos, etiquetas ("Monto"), opciones ("Deuda", "Préstamo", "Empaque", "Una vez") salen negros sobre `#132636`, con contraste 1.36:1.

Hay 9 archivos que dibujan un `<dialog>` (`Ventana.tsx`, `Confirmar.tsx`, `HojaInferior.tsx`, `Gastos.tsx`, `VentanaConBoton.tsx`, `ReciboVenta.tsx`, `DialogoFiltros.tsx`, `PanelCarritos.tsx`, `GaleriaVitrina.tsx`).

**Cambio:** una sola regla en `src/app/globals.css`, dentro de `@layer base`: `dialog { color: var(--color-texto); }`. Dentro de `@layer base` para que los `text-*` explícitos de cada modal sigan ganando. Se probó inyectándola en el navegador, sin tocar el repo: el modal "Registrar un gasto" pasó de títulos invisibles a legibles.

### Causa 2. Tarjetas de color con tokens de texto que cambian de tema
- **`HeroMovimientos.tsx:30`:** la tarjeta usa `!bg-teal text-white`. En oscuro, `--color-teal` se vuelve turquesa claro (`#77e4d9`) y el texto sigue blanco: "Neto del periodo" 1.4:1, "−$10.00" 1.3:1, "+$22.50" 1.1:1. En claro, los números en `text-chip-rojo` sobre ese turquesa quedan en 4.5 o menos (4.48 el "−$32.50", 3.99 el subtítulo).
- **`BalanceGeneral.tsx:233,260`:** la tarjeta violeta (`#5b3df5`) pone "−$19.20" en `text-chip-rojo` y sale violeta sobre violeta, contraste 1.0:1. El número negativo, que es justo el dato importante, desaparece. Los subtítulos en `text-white/80` quedan en 4.48.

**Cambio:** el número principal siempre en blanco puro sobre el bloque violeta, con signo "−" y sin cambiar de color; lo positivo o negativo se dice con un chip al lado. Se acaba el turquesa como bloque grande (ver regla 4).

### Causa 3. Fondo claro fijo con texto que se invierte en oscuro
`bg-white`, `bg-white/70` y `bg-perla` no cambian con el tema, pero `text-teal-oscuro`, `text-texto` y `text-texto-2` sí. En oscuro queda texto claro sobre fondo claro:
- `Chat.tsx:453`: sugerencias del asistente ("Resúmeme cómo me fue…") 1.7:1.
- `ZonaFotos.tsx:302`: "Sacar foto" 1.1:1 y "Cada una" 1.1:1.
- `EquipoPanel.tsx:161`: la etiqueta "Titular del negocio" 1.2:1.

En todo `src` hay 107 usos de `bg-white` sin su `dark:bg-*` (muchos son de la tienda pública, que es solo clara por diseño) y 26 que además llevan texto que se invierte.

**Cambio:** en el panel, usar `bg-superficie` o `bg-gris-50`, que sí cambian con el tema. Y una regla de lint (ver 5).

### Causa 4. El violeta como texto en oscuro
`text-primary` (`violeta-9`, `#5b3df5`) sobre la tarjeta oscura (`#132636`) da 2.53:1 ("2 variantes" en Productos). Hay 25 usos de `text-primary` sin variante oscura.

**Cambio:** un token nuevo de "acción como texto": `violeta-10` en claro (7.7:1) y `violeta-6` en oscuro (6.0:1). El relleno de botones se queda en `violeta-9` con letra blanca (6.1:1).

### Causa 5. Opacidades que bajan el texto
- Decimales de las cifras grandes (`CifraPeriodo.tsx:22`, `text-[0.55em] opacity-55`): ".50" 3.8:1 en claro y ".20" 2.9:1 sobre violeta.
- Subtítulos `text-white/80` y `/70` sobre color (4.5 o menos).
- Placeholders `text-texto-2/70` (3.8:1).
- Separador de las migas `text-teal-oscuro/30` (`Migas.tsx:131`): 1.9:1 en claro y 2.6:1 en oscuro. Es decorativo, pero se puede subir a /50.

**Cambio:** los decimales con opacidad de al menos 0.8; subtítulos sin transparencia (usar el token de texto secundario); placeholders con `texto-2` entero.

### Causa 6. Detalles sueltos
- Menú lateral activo: letra clara sobre `#725ef2`, 4.1:1 (el relleno parece pasar por `violeta-8` en hover). Fijarlo en `violeta-9` o `violeta-10`.
- Insignia numérica del menú ("2"): 3.6:1 en claro y 4.1:1 en oscuro.
- Página 404 (`not-found.tsx`): texto claro sobre fondo blanco en oscuro.
- Productos en claro: algunos textos sobre foto salen oscuros sobre oscuro (`$13.50`, "9 unidades · 27 días sin…"). **Sin verificar la causa:** falta ver el código de la tarjeta.
- Chips "Pendiente" con `dark:bg-lima-11 dark:text-white` dentro de menús: medidos como 1.1:1 en el auditor, pero la medición puede estar afectada por el fondo del menú. **Sin verificar.**

## 3. La regla del color

Una sola mirada. Los valores ya están medidos contra la superficie clara (`#ffffff`) y la oscura (`#132636`).

| Rol | Se usa para | Fondo (relleno) | Texto sobre superficie, claro | Texto sobre superficie, oscuro |
|---|---|---|---|---|
| **Acción** (violeta) | Botón principal, selección, foco, enlace activo | `violeta-9` con letra blanca (6.1:1) | `violeta-10` (7.7:1) | `violeta-6` (6.0:1) |
| **Entra dinero** (turquesa) | Cobros, ingresos, ganancia positiva | tinte suave | `turquesa-11` (6.4:1) | `turquesa-6` (11.0:1) |
| **Sale dinero** (peligro) | Gastos, deudas, ganancia negativa, errores | tinte suave | `peligro-11` (7.4:1) | `peligro-7` (5.7:1) |
| **Aviso** | Poco stock, por vencer, pendiente | tinte suave | ámbar (token nuevo, por definir) | ámbar claro (por definir) |
| **Neutro** | Todo lo demás | `superficie`, `gris-50` | `tinta-11` (8.4:1) | `tinta-6` (8.7:1) |
| **Marca** | Kori y el logo | lima | no se usa como color de texto | no se usa como color de texto |

Reglas de uso:
1. **Un solo bloque de color grande por pantalla**, y es el número principal. Solo puede ser violeta (acción) o tinta. Turquesa, celeste y lima nunca son bloques grandes.
2. **Verde y rojo solo para dinero**: lo que entra y lo que sale. No para decorar ni para estados de pedido.
3. **Lima solo en Kori y el logo.** El aviso pasa a ámbar, un token nuevo. Hoy lima también se usa como aviso (chips "Pendiente", "Titular del negocio").
4. **Los números grandes no cambian de color según el signo**: van en el color del bloque, con "−" delante. El color lo lleva un chip al lado.
5. **Sin transparencia en el texto.** Para un texto secundario se usa el token de texto secundario, no `/70`.
6. **Contraste mínimo AA** (4.5:1; 3:1 en texto grande) en claro y oscuro. Los separadores decorativos pueden bajar a 3:1.
7. **Superficies que cambian con el tema.** En el panel, `bg-white` y `bg-perla` quedan prohibidos sin su versión oscura.
8. **Sin degradados ni resplandores en el panel.** El fondo del panel hoy tiene un degradado y brillos violeta y turquesa, y los botones principales tienen un resplandor. La dirección A los quita.

## 4. Lista de cambios propuestos (sin aplicar)

| # | Cambio | Dónde | Tamaño |
|---|---|---|---|
| 1 | `dialog { color: var(--color-texto) }` en `@layer base` | `globals.css` | Una línea. Arregla unos 100 fallos |
| 2 | Rehacer la tarjeta principal de Movimientos: bloque violeta o tinta, números en blanco, entradas y salidas en chips | `HeroMovimientos.tsx` | S |
| 3 | Balance: número principal en blanco con "−", subtítulos sin `/80` | `BalanceGeneral.tsx` | S |
| 4 | Sustituir `bg-white`, `bg-white/70` y `bg-perla` del panel por tokens de superficie | `Chat.tsx`, `ZonaFotos.tsx`, `EquipoPanel.tsx` y otros del panel | S a M |
| 5 | Token nuevo "acción como texto" y usarlo en los `text-primary` del panel | `globals.css` y 25 usos | M |
| 6 | Decimales, placeholders, subtítulos y separador de migas sin transparencia baja | `CifraPeriodo.tsx`, `Migas.tsx` y campos | S |
| 7 | Menú lateral activo e insignia numérica | `src/components/nav/` | S |
| 8 | Token de aviso en ámbar y reemplazar el lima de aviso | `globals.css` y chips | M |
| 9 | Quitar el degradado y los brillos del fondo del panel y el resplandor de botones | `globals.css` (`data-vidrio`, `main[data-vidrio]`) | M |
| 10 | Verificar los dos puntos sin confirmar (Productos en claro, chips en menús) | Productos, menús | S |

Después de aplicar: volver a correr el auditor y comparar. La meta es cero fallos en el panel, en claro y oscuro.

## 5. Regla de lint propuesta

Según `CLAUDE.md`, si una corrección se repite hay que proponer una regla en `eslint/reglas-kora.mjs`. Propongo dos para el panel (`src/features/**` salvo `catalog`, que es la tienda pública, y `src/components/**`):
- **`bg-white`, `bg-black` y `bg-perla` sin su variante `dark:`**: "usa un token de superficie (`bg-superficie`, `bg-gris-50`) o agrega `dark:bg-…`".
- **`text-white/NN` con NN menor que 90** y `opacity-NN` con NN menor que 80 sobre texto: "no bajes la opacidad del texto; usa el token de texto secundario".

## 6. Decisiones (26 dic)

**Actualización, 26 dic (tarde): la línea gráfica del panel pasa a ser la de los mockups de Melissa en Figma** (Inicio `350:2` y Vender `356:2` del archivo "Rebrand - ideas de nombre, logo y branding"). Esos mockups ya usan Onest, el violeta como única acción y el ámbar de aviso. Cambian tres reglas de la sección 3:
- **Regla 8 (degradados):** se permite **un solo degradado suave, en la tarjeta del número principal** (de tinta a un tinte violeta). Nada de brillos en el fondo ni resplandores en botones.
- **Regla 3 (lima):** el lima se permite **sobre fondos tinta** (tarjeta principal, barra lateral, etiqueta "Nuevo") como color de dato positivo o de acento, además de Kori y el logo. Sobre fondo claro no se usa.
- **Regla 2 (verde y rojo):** verde, ámbar y rojo valen para **estado y dinero**, siempre con una palabra al lado. Como texto sobre fondo claro se usan versiones más oscuras (ámbar `#8f5600`, verde `#0b7a4e`, rojo `#c0392b`, todas sobre 5.3:1); el color vivo queda para barras y puntos.

Aprobadas por Melissa:
1. **La regla de la sección 3**, incluido "un solo bloque de color grande, y solo violeta o tinta".
2. **Quitar el degradado, los brillos del fondo del panel y el resplandor de los botones** (cambio 9).
3. **El aviso pasa a ámbar y el lima queda solo para Kori y el logo.**

**Aplicado:** el cambio 1 (`dialog { color: var(--color-texto) }` en `@layer base` de `globals.css`).
**Pendiente, para el paso 10 del plan 1:** los cambios 2 al 10, junto con la tipografía Onest y el logo nuevo.


**Línea gráfica y escala de radios (26 dic, aprobadas).** El panel sigue sus mockups de Figma de Inicio y Vender, con tema oscuro y menú hamburguesa en celular propuestos por Claude. Radios: 8, 12, 20 y 999 px. Detalle en `PLANES.md`, plan 1, pasos 5, 9 y 10.
