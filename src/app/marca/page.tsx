import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Aviso } from "@/components/ui/Aviso";
import { Button } from "@/components/ui/Button";
import { BotonIcono } from "@/components/ui/BotonIcono";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { EncabezadoTarjeta } from "@/components/ui/EncabezadoTarjeta";
import { Estrellas } from "@/components/ui/Estrellas";
import { Globo } from "@/components/ui/Globo";
import { InfoKora } from "@/components/ui/InfoKora";
import { TablaKora } from "@/components/ui/TablaKora";
import { TarjetaStat } from "@/components/ui/TarjetaStat";
import { TituloPaso } from "@/components/ui/TituloPaso";
import { DemoCampos, DemoFeedback, DemoNavegacion, DemoOpciones } from "./Demos";
import { Icon, type NombreIcono } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { POSES, PoseKori, type NombrePose } from "@/components/ui/PoseKori";
import { StatusChip, type Estado } from "@/components/ui/StatusChip";

export const metadata: Metadata = {
  title: "Sistema de diseño · Kora",
  robots: { index: false },
};

const ESCALAS = [
  { nombre: "violeta", uso: "Acción principal del panel y chispas de Kori" },
  { nombre: "lima", uso: "Kori y el fondo de las imágenes al compartir" },
  { nombre: "turquesa", uso: "Apoyo: tu enlace y las ganancias" },
  { nombre: "celeste", uso: "Informativo" },
  { nombre: "tinta", uso: "Texto, contornos y neutros" },
  { nombre: "peligro", uso: "Solo errores" },
  { nombre: "noche", uso: "Fondos del modo oscuro" },
] as const;

const PASOS = (n: number) => Array.from({ length: n }, (_, i) => i + 1);

const TIPOGRAFIA = [
  { clase: "text-display", nombre: "display", medida: "72 / 76", muestra: "Tus cuentas claras" },
  { clase: "text-h1", nombre: "h1", medida: "56 / 60", muestra: "Tu tienda en línea" },
  { clase: "text-h2", nombre: "h2", medida: "40 / 44", muestra: "Vende desde tu celular" },
  { clase: "text-h3", nombre: "h3", medida: "28 / 32", muestra: "Pedidos de hoy" },
  { clase: "text-h4", nombre: "h4", medida: "22 / 28", muestra: "Resumen de la semana" },
] as const;

const ESTADOS: Estado[] = ["disponible", "apartado", "poco_stock", "vendido", "pendiente", "pagado", "preparando", "enviado", "entregado", "cancelado"];

const ICONOS: NombreIcono[] = [
  "inicio", "productos", "pedidos", "clientes", "ganancia", "ajustes", "tienda", "carrito", "moneda", "billetera", "enlace", "campana",
  "buscar", "editar", "borrar", "copiar", "descargar", "calendario", "check", "alerta", "info", "ayuda", "usuario", "corazon",
];

function Seccion({ id, titulo, texto, children }: { id: string; titulo: string; texto?: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-linea py-12">
      <h2 className="font-heading text-h3 text-teal-oscuro">{titulo}</h2>
      {texto && <p className="mt-2 max-w-2xl text-base text-texto-2">{texto}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

function Rotulo({ children }: { children: ReactNode }) {
  return <p className="mb-3 text-overline uppercase text-texto-2">{children}</p>;
}

export default function PaginaSistemaDeDiseno() {
  const secciones = [
    ["principios", "Principios"],
    ["logo", "Logo y Kori"],
    ["color", "Color"],
    ["tipografia", "Tipografía"],
    ["formas", "Formas"],
    ["botones", "Botones"],
    ["formularios", "Formularios"],
    ["datos", "Datos"],
    ["feedback", "Avisos"],
    ["navegacion", "Navegación"],
    ["iconos", "Íconos"],
    ["voz", "Voz"],
  ] as const;

  return (
    <main className="min-h-screen bg-fondo text-texto">
      <header className="sticky top-0 z-10 border-b border-linea bg-fondo/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center gap-6 px-5 py-3">
          <Logo className="h-7" />
          <span className="text-sm text-texto-2">Sistema de diseño</span>
          <nav aria-label="Secciones" className="ml-auto hidden gap-4 text-sm md:flex">
            {secciones.map(([id, nombre]) => (
              <a key={id} href={`#${id}`} className="text-texto-2 transition-colors hover:text-teal-oscuro">
                {nombre}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 pb-24">
        <div className="flex flex-col items-start gap-8 py-14 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-overline uppercase text-texto-2">Kora</p>
            <h1 className="mt-3 font-heading text-h1 text-teal-oscuro max-md:text-h2">Tu tienda en línea y tus cuentas claras.</h1>
            <p className="mt-4 max-w-xl text-lg text-texto-2">
              Todo lo que se usa para armar una pantalla de Kora: color, letra, formas, componentes y voz. Cada muestra sale del código real, así que esta página
              nunca se desactualiza.
            </p>
          </div>
          <PoseKori nombre="saluda" className="w-40 shrink-0" />
        </div>

        <Seccion id="principios" titulo="Principios">
          <div className="grid gap-4 md:grid-cols-3">
            {[
              ["Cercana", "Hablamos de tú y sin tecnicismos. Siempre decimos “dinero”."],
              ["Clara", "Una acción principal por pantalla. Lo que no manda, va en un botón suave."],
              ["Juguetona con medida", "La landing y las vitrinas pueden jugar. El panel es más sobrio. Kori acompaña, no es protagonista."],
            ].map(([t, d]) => (
              <Card key={t} nivel="plano">
                <h3 className="font-heading text-h4 text-teal-oscuro">{t}</h3>
                <p className="mt-2 text-sm text-texto-2">{d}</p>
              </Card>
            ))}
          </div>
        </Seccion>

        <Seccion id="logo" titulo="Logo y Kori" texto="El logotipo va en minúsculas, dibujado con Onest. Kori es una moneda lima con contorno tinta.">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="flex h-44 items-center justify-center rounded-tarjeta border border-linea bg-superficie">
              <Logo className="h-12" />
            </div>
            <div className="flex h-44 items-center justify-center rounded-tarjeta bg-tinta-12">
              <Logo claro className="h-12" />
            </div>
          </div>
          <Rotulo>Poses de Kori</Rotulo>
          <div className="mt-3 flex flex-wrap gap-4">
            {(Object.keys(POSES) as NombrePose[]).map((p) => (
              <figure key={p} className="flex w-32 flex-col items-center gap-2 rounded-tarjeta border border-linea bg-superficie p-4">
                <PoseKori nombre={p} className="w-20" />
                <figcaption className="text-xs text-texto-2">{p}</figcaption>
              </figure>
            ))}
          </div>
        </Seccion>

        <Seccion
          id="color"
          titulo="Color"
          texto="Siete escalas (noche tiene 6 pasos, las demás 12). En el código se usan los tokens (bg-violeta-9, text-tinta-12), nunca un hexadecimal suelto."
        >
          <div className="space-y-8">
            {ESCALAS.map(({ nombre, uso }) => (
              <div key={nombre}>
                <div className="mb-2 flex items-baseline gap-3">
                  <h3 className="font-heading text-h4 capitalize text-teal-oscuro">{nombre}</h3>
                  <span className="text-sm text-texto-2">{uso}</span>
                </div>
                <div className="grid grid-cols-6 gap-1.5 md:grid-cols-12">
                  {PASOS(nombre === "noche" ? 6 : 12).map((n) => (
                    <div key={n} className="overflow-hidden rounded-tarjeta border border-linea">
                      <div className="h-14" style={{ backgroundColor: `var(--color-${nombre}-${n})` }} />
                      <p className="bg-superficie px-1.5 py-1 text-center text-xs text-texto-2">{n}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <Rotulo>Los tres de la marca</Rotulo>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {[
              ["lima-9", "Kori"],
              ["tinta-12", "Contorno y texto"],
              ["violeta-9", "Acción principal"],
            ].map(([token, rol]) => (
              <div key={token} className="flex items-center gap-4 rounded-tarjeta border border-linea bg-superficie p-4">
                <span className="size-14 shrink-0 rounded-full border border-linea" style={{ backgroundColor: `var(--color-${token})` }} />
                <div>
                  <p className="font-medium text-teal-oscuro">{rol}</p>
                  <p className="text-sm text-texto-2">{token}</p>
                </div>
              </div>
            ))}
          </div>
        </Seccion>

        <Seccion id="tipografia" titulo="Tipografía" texto="Onest en toda la app: semibold para títulos y cifras, regular para el resto.">
          <div className="divide-y divide-linea rounded-tarjeta border border-linea bg-superficie">
            {TIPOGRAFIA.map(({ clase, nombre, medida, muestra }) => (
              <div key={nombre} className="flex flex-col gap-1 px-5 py-4 md:flex-row md:items-baseline md:gap-6">
                <p className="w-28 shrink-0 text-sm text-texto-2">
                  {nombre} <span className="opacity-70">{medida}</span>
                </p>
                <p className={`font-heading ${clase} min-w-0 text-teal-oscuro max-md:!text-h3`}>{muestra}</p>
              </div>
            ))}
            <div className="flex flex-col gap-1 px-5 py-4 md:flex-row md:items-baseline md:gap-6">
              <p className="w-28 shrink-0 text-sm text-texto-2">cuerpo</p>
              <div className="space-y-1">
                <p className="text-lg">Texto grande: para introducciones.</p>
                <p className="text-base">Texto base: lo que se lee en una pantalla.</p>
                <p className="text-sm">Texto chico: ayudas y detalles.</p>
                <p className="text-overline uppercase">Overline</p>
              </div>
            </div>
          </div>
        </Seccion>

        <Seccion id="formas" titulo="Formas" texto="Escala de radios de 8, 12, 20 y 999 px (píldora); los botones pasan de píldora a 12 px al aplicar los componentes. Borde fino y ninguna sombra en tarjetas ni controles. Controles de 48 px (chicos de 44).">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-tarjeta border border-linea bg-superficie p-5">
              <div className="h-12 rounded-full border border-primary bg-primary" />
              <p className="mt-3 text-sm text-texto-2">Píldora (rounded-full): botones, campos de una línea, opciones y chips.</p>
            </div>
            <div className="rounded-tarjeta border border-linea bg-superficie p-5">
              <div className="h-12 rounded-tarjeta border border-linea bg-gris-50" />
              <p className="mt-3 text-sm text-texto-2">20 px (rounded-tarjeta): tarjetas, ventanas, menús y texto largo.</p>
            </div>
          </div>
        </Seccion>

        <Seccion id="botones" titulo="Botones, tarjetas y estados">
          <div className="space-y-10">
            <div>
              <Rotulo>Botones</Rotulo>
              <div className="flex flex-wrap items-center gap-3">
                <Button>Primario</Button>
                <Button variante="secundario">Secundario</Button>
                <Button variante="suave">Suave</Button>
                <Button variante="peligro">Peligro</Button>
                <Button icono="mas">Con ícono</Button>
                <Button disabled>Deshabilitado</Button>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Button tamano="chico">Chico</Button>
                <Button tamano="barra" variante="secundario">
                  Barra
                </Button>
                <BotonIcono icono="editar" etiqueta="Editar" />
                <BotonIcono icono="copiar" etiqueta="Copiar" variante="suave" tamano="chico" />
                <BotonIcono icono="borrar" etiqueta="Borrar" variante="peligro" />
              </div>
            </div>

            <div>
              <Rotulo>Tarjetas</Rotulo>
              <div className="grid gap-4 md:grid-cols-4">
                <Card nivel="plano">
                  <p className="font-medium text-teal-oscuro">Plana</p>
                  <p className="mt-1 text-sm text-texto-2">Para lo que se lee.</p>
                </Card>
                <Card>
                  <p className="font-medium text-teal-oscuro">Tarjeta</p>
                  <p className="mt-1 text-sm text-texto-2">El contenido principal.</p>
                </Card>
                <Card tono="marca">
                  <p className="font-medium">Marca</p>
                  <p className="mt-1 text-sm text-primary-foreground/80">Una sola por pantalla.</p>
                </Card>
                <Card tono="aviso">
                  <p className="font-medium text-teal-oscuro">Aviso</p>
                  <p className="mt-1 text-sm text-texto-2">Cuando algo requiere atención.</p>
                </Card>
              </div>
            </div>

            <div>
              <Rotulo>Estados</Rotulo>
              <div className="flex flex-wrap gap-2">
                {ESTADOS.map((e) => (
                  <StatusChip key={e} estado={e} />
                ))}
              </div>
            </div>

            <div>
              <Rotulo>Avisos</Rotulo>
              <div className="grid gap-3 md:grid-cols-2">
                <Aviso>Tu enlace ya está listo para compartir.</Aviso>
                <Aviso tipo="alerta">Te quedan pocas unidades de este producto.</Aviso>
              </div>
            </div>
          </div>
        </Seccion>

        <Seccion id="formularios" titulo="Formularios" texto="Cada campo ya trae etiqueta, error y altura de 48 px. No se arma uno desde cero.">
          <div className="space-y-12">
            <div>
              <Rotulo>Campos</Rotulo>
              <DemoCampos />
            </div>
            <div>
              <Rotulo>Opciones</Rotulo>
              <DemoOpciones />
            </div>
          </div>
        </Seccion>

        <Seccion id="datos" titulo="Datos" texto="Para mostrar números, listas y pantallas vacías.">
          <div className="space-y-10">
            <div>
              <Rotulo>Tarjeta con número</Rotulo>
              <div className="grid gap-4 md:grid-cols-3">
                <TarjetaStat titulo="Ventas de hoy" valor="$128.50" icono="ganancia" cambio={{ texto: "+12%", bien: true, sube: true, periodo: "vs. ayer" }} />
                <TarjetaStat titulo="Gastos" valor="$42.00" icono="billetera" tono="ambar" cambio={{ texto: "+8%", bien: false, sube: true, periodo: "esta semana" }} />
                <TarjetaStat titulo="Pedidos" valor="14" icono="pedidos" tono="celeste" nota="3 por preparar" />
                <TarjetaStat titulo="Poco stock" valor={2} icono="caja" tono="ambar" nota="Productos que se acaban." chip={{ texto: "Ojo" }} />
              </div>
            </div>
            <div>
              <Rotulo>Tabla</Rotulo>
              <TablaKora
                etiqueta="Pedidos de ejemplo"
                clave={(f) => f.id}
                filas={[
                  { id: "1", cliente: "Ana Pérez", total: "$24.00", estado: "pagado" as Estado },
                  { id: "2", cliente: "Luis Gómez", total: "$13.50", estado: "pendiente" as Estado },
                  { id: "3", cliente: "Marta Ruiz", total: "$56.00", estado: "enviado" as Estado },
                ]}
                columnas={[
                  { id: "cliente", encabezado: "Cliente", celda: (f) => f.cliente },
                  { id: "estado", encabezado: "Estado", celda: (f) => <StatusChip estado={f.estado} /> },
                  { id: "total", encabezado: "Total", alinear: "derecha", celda: (f) => f.total },
                ]}
                apilada={(f) => (
                  <div className="flex items-center justify-between gap-3">
                    <span>{f.cliente}</span>
                    <StatusChip estado={f.estado} />
                    <span>{f.total}</span>
                  </div>
                )}
              />
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <Rotulo>Encabezado de tarjeta</Rotulo>
                <Card nivel="plano" className="space-y-4">
                  <EncabezadoTarjeta icono="tienda" color="verde" titulo="Tu tienda" ayuda="Lo que ven tus clientes." />
                  <EncabezadoTarjeta icono="moneda" color="amarillo" titulo="Pagos" />
                </Card>
              </div>
              <div>
                <Rotulo>Paso numerado y estrellas</Rotulo>
                <Card nivel="plano" className="space-y-4">
                  <TituloPaso numero={1}>Cuéntanos de tu producto</TituloPaso>
                  <TituloPaso numero={2}>Sube las fotos</TituloPaso>
                  <Estrellas valor={4} />
                </Card>
              </div>
            </div>
            <div>
              <Rotulo>Pantalla vacía</Rotulo>
              <EmptyState titulo="Todavía no tienes pedidos" texto="Comparte tu enlace y los pedidos aparecen aquí." accion={<Button icono="enlace">Copiar mi enlace</Button>} />
            </div>
          </div>
        </Seccion>

        <Seccion id="feedback" titulo="Avisos y ventanas" texto="Toca cada botón para verlos funcionando.">
          <div className="space-y-8">
            <DemoFeedback />
            <div>
              <Rotulo>Kori habla</Rotulo>
              <div className="flex items-end gap-4">
                <PoseKori nombre="asoma" className="w-20" />
                <Globo>¡Tu primera venta!</Globo>
                <InfoKora etiqueta="Qué es esto">Una ayuda corta que aparece al tocar.</InfoKora>
              </div>
            </div>
          </div>
        </Seccion>

        <Seccion id="navegacion" titulo="Navegación" texto="Menús, listas que se deslizan y la manera de volver.">
          <DemoNavegacion />
        </Seccion>

        <Seccion id="iconos" titulo="Íconos" texto="Lucide con nombres propios en español, trazo de 1.75. Se usan con el componente Icon.">
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {ICONOS.map((n) => (
              <div key={n} className="flex flex-col items-center gap-2 rounded-tarjeta border border-linea bg-superficie px-2 py-4">
                <Icon nombre={n} className="size-6 text-teal-oscuro" />
                <span className="text-xs text-texto-2">{n}</span>
              </div>
            ))}
          </div>
        </Seccion>

        <Seccion id="voz" titulo="Voz" texto="De tú, cercana, sin tecnicismos.">
          <div className="grid gap-4 md:grid-cols-2">
            <Card nivel="plano">
              <p className="text-overline uppercase text-turquesa-11 dark:text-turquesa-6">Así sí</p>
              <ul className="mt-3 space-y-2 text-base">
                <li>“Tu dinero de hoy”</li>
                <li>“Comparte tu enlace”</li>
                <li>“Todavía no tienes pedidos”</li>
              </ul>
            </Card>
            <Card nivel="plano">
              <p className="text-overline uppercase text-peligro-10 dark:text-peligro-5">Así no</p>
              <ul className="mt-3 space-y-2 text-base text-texto-2">
                {/* eslint-disable-next-line kora/dinero -- es el contraejemplo de la voz */}
                <li>“Tu plata de hoy”</li>
                <li>“Realice la compartición del URL”</li>
                <li>“No existen registros de pedidos”</li>
              </ul>
            </Card>
          </div>
        </Seccion>
      </div>
    </main>
  );
}
