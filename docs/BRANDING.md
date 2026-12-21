# Kora: la marca

- **Nombre:** Kora (el logotipo va en minúsculas, `kora`, en Cal Sans).
- **Qué decimos que es:** "Tu tienda en línea y tus cuentas claras."
- **Personaje:** Kori, una moneda lima, 2D, con contorno tinta. Poses en `public/kora/` y `src/components/ui/PoseKori.tsx`.
- **Logo:** `public/kora/logo.svg` y `logo-blanco.svg` (fondos oscuros), con `src/components/ui/Logo.tsx`.
- **Color:** escalas `lima`, `tinta` y las demás de `src/app/globals.css`; usar los tokens, no hexadecimales. Los colores de marca salen del logo: lima `#C8F169` (`lima-9`, Kori y el fondo de las imágenes al compartir), tinta `#0E1F2B` (`tinta-12`, contorno y texto) y violeta `#5B3DF5` (`violeta-9`, las chispas de Kori y la acción principal del panel). Turquesa es el color de apoyo ("tu enlace", ganancias) y celeste el informativo. Peligro solo para errores. El nombre `mango` es heredado: hoy apunta a turquesa. El toldo de rayas no es de la marca.
- **Formas:** solo dos radios: píldora (`rounded-full`) y `rounded-tarjeta` (24 px). No usar `rounded-xl/2xl/3xl` ni valores sueltos en `components/ui`; gradientes con grano en publicidad.
- **Voz:** de vos, cercana y sin tecnicismos. "Dinero", nunca "plata".

## Reglas de unificación (components/ui)

- **Radios:** solo dos: `rounded-full` (botones, campos de una línea, opciones, chips) y `rounded-tarjeta` (24 px: tarjetas, ventanas, menús, texto largo y piezas chicas). No existe `rounded-campo`.
- **Alturas:** control normal 48 px (`h-12`), chico 44 px (`h-11`). Campos y botones miden igual. Texto de campo: `text-base`.
- **Color:** acción y selección en `primary` (violeta). Estados con las escalas (turquesa bien, celeste en camino, lima atención, violeta enviado, tinta cerrado, peligro cancelado). Sin nombres viejos (`teal`, `mango`, `rosa`, `ficha-*`, `chip-*`) en el panel.
- **Bordes:** siempre `border-linea`; al enfocar, `border-primary`. Sin anillos ni halos.
- **Sombras:** ninguna en tarjetas ni controles. Solo `shadow-lg` en lo que flota (menús, listas, avisos, ventanas).
- **Hover neutro:** `hover:bg-hover-claro dark:hover:bg-noche-4`.
- Las excepciones son la landing, las vitrinas y los componentes públicos (`Pie`, `BotonPublico`, `BotonesKora`, `CintaFrases`, `PantallaCaida`), que mantienen su lenguaje juguetón.
