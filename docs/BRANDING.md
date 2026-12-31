# Kora: la marca

> **Aviso (26 dic):** la marca cambia. Dirección sobria tipo iPhone, tipografía **Onest** (reemplaza a Cal Sans y DM Sans) y logo nuevo con la palabra "kora" en Onest. Lo de abajo describe la marca anterior hasta que se aplique el paso 10 del plan 1 (`PLANES.md`).

- **Nombre:** Kora (el logotipo va en minúsculas, `kora`, en Cal Sans).
- **Qué decimos que es:** "Tu tienda en línea y tus cuentas claras."
- **Personaje:** Kori, una moneda lima, 2D, con contorno tinta. Poses en `public/kora/` y `src/components/ui/PoseKori.tsx`.
- **Logo:** `public/kora/logo.svg` y `logo-blanco.svg` (fondos oscuros), con `src/components/ui/Logo.tsx`.
- **Color:** escalas `lima`, `tinta` y las demás de `src/app/globals.css`; usar los tokens, no hexadecimales. Los colores de marca salen del logo: lima `#C8F169` (`lima-9`, Kori y el fondo de las imágenes al compartir), tinta `#0E1F2B` (`tinta-12`, contorno y texto) y violeta `#5B3DF5` (`violeta-9`, las chispas de Kori y la acción principal del panel). Turquesa es el color de apoyo ("tu enlace", ganancias) y celeste el informativo. Peligro solo para errores. El nombre `mango` es heredado: hoy apunta a turquesa. El toldo de rayas no es de la marca.
- **Formas (cambiará, aprobado el 26 dic, ver `PLANES.md` plan 1 paso 10): escala de 8, 12, 20 y 999 px en lugar de lo siguiente.** Hasta aplicarlo, esto describe lo actual: solo dos radios: píldora (`rounded-full`) y `rounded-tarjeta` (24 px). No usar `rounded-xl/2xl/3xl` ni valores sueltos en `components/ui`; gradientes con grano en publicidad.
- **Voz:** de tú (español neutro, sin regionalismos), cercana y sin tecnicismos. "Dinero", nunca "plata".

## Reglas de unificación (components/ui)

- **Radios:** solo dos: `rounded-full` (botones, campos de una línea, opciones, chips) y `rounded-tarjeta` (24 px: tarjetas, ventanas, menús, texto largo y piezas chicas). No existe `rounded-campo`.
- **Esquinas dentro de una tarjeta:** lo que va dentro de otra tarjeta lleva el radio de la de afuera menos el relleno de esa (24 px − 12 px = 12 px con `p-3`), así las esquinas quedan concéntricas y no chocan. `Card` y `estiloCard` lo hacen con `dentroDe="p-3 md:p-4"` (el relleno de la tarjeta de afuera); para lo que no es una tarjeta, `RADIO_DENTRO[relleno]` de `components/ui/tarjeta.ts`. Aplicado en la ficha de Nuevo producto (zona de fotos, cartel de Kori, línea de costo); falta revisar el resto de la app.
- **Alturas:** control normal 48 px (`h-12`), chico 44 px (`h-11`). Campos y botones miden igual. Texto de campo: `text-base`.
- **Color:** acción y selección en `primary` (violeta). Estados con las escalas (turquesa bien, celeste en camino, lima atención, violeta enviado, tinta cerrado, peligro cancelado). Sin nombres viejos (`teal`, `mango`, `rosa`, `ficha-*`, `chip-*`) en el panel.
- **Bordes:** `border-linea` para tarjetas y separadores; los campos (inputs, selects, steppers, texto largo) llevan `border-borde-campo`, un poco más oscuro para que se vean sobre la tarjeta. Al enfocar, `border-primary`. Sin anillos ni halos. Placeholder en `placeholder:text-texto-2/80`. Los campos de formulario mantienen su propio radio (`rounded-2xl`), distinto del de botones y chips. Un campo que solo lleva un monto o una cantidad no ocupa todo el ancho.
- **Sombras:** ninguna en tarjetas ni controles. Solo `shadow-lg` en lo que flota (menús, listas, avisos, ventanas).
- **Hover neutro:** `hover:bg-hover-claro dark:hover:bg-noche-4`.
- Las excepciones son la landing, las vitrinas y los componentes públicos (`Pie`, `BotonPublico`, `BotonesKora`, `CintaFrases`, `PantallaCaida`), que mantienen su lenguaje juguetón.
