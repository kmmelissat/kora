@AGENTS.md

## Leer poco

- El `README.md` ya no se carga solo: leelo por secciones cuando haga falta (reglas propias de ESLint, variables de entorno, estructura y fronteras).
- **Qué es Kora, para quién y qué entra al lanzamiento:** `docs/VISION.md`. **El orden de trabajo (estrategia B, módulo por módulo):** `docs/PLANES.md`. Lo que molesta hoy, tal cual se dijo: `docs/MOLESTIAS.md`. Antes de proponer o rediseñar algo, leé la parte de `VISION.md` que lo toca.
- **El mapa del repo está en `docs/FEATURES.md`** (sección "Mapa del repo": cada sección, sus rutas y su carpeta de código). Andá directo a la feature en vez de explorar carpetas. `docs/PROGRESO.md` es histórico (solo lo lee `pnpm esquema`): no lo uses como referencia. `docs/app.md` y `docs/PRECIOS.md` tienen un aviso arriba: la visión nueva manda.
- Cómo se conectan las capas (clientes de Supabase, Server Actions, RLS, APIs, SEO): `docs/ARQUITECTURA.md`.
- Si agregás una pantalla o una función, actualizá `docs/FEATURES.md` (lo que hace y, si cambia, el mapa).
- **Cómo está la base hoy:** `docs/esquema_actual.sql` tiene la última versión de cada tabla, función y política. Buscá con grep `-- función <nombre>` o `-- tabla <nombre>` y leé solo ese tramo; no recorras `supabase/*.sql`. Si agregás o cambiás un `.sql`, corré `pnpm esquema`.
- `src/lib/supabase/database.types.ts` (~2 400 líneas, generado): buscá la tabla o función con grep y leé solo ese tramo.
- `docs/app.md` es la fuente de verdad pero es largo: buscá la sección (§) que necesitás y leé solo esa. Los demás `docs/*.md`, solo si la tarea los toca (`BRANDING.md` para pantallas).
- Archivos grandes (`SistemaDeDiseno.tsx`, `motor.test.ts`, `src/lib/textos/productos.ts`): leé por rangos.
- No abras los lockfiles ni `tsconfig.tsbuildinfo`.
- Las reglas de voz, dinero, rutas y colores las revisa `npx eslint` (ver "reglas propias" en el README): no hace falta repetirlas acá. Si te corrigen lo mismo dos veces, proponé una regla en `eslint/reglas-kora.mjs`.
- Un cambio de pantalla se cierra mirando `pnpm capturas` (con `pnpm dev` corriendo), no de memoria.
- Verificá con el alcance más chico que sirva: `npx vitest run <carpeta> --reporter=dot`, `npx eslint <archivos>`. La suite entera y `next build`, solo al cerrar una tarea grande.
