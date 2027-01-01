import { listarCategorias } from "@/features/categories/repositorio";
import type { Metadata } from "next";
import Link from "next/link";
import { MenuNuevoProducto } from "@/features/products/ui/MenuNuevoProducto";
import { PageHeader } from "@/components/nav/PageHeader";
import { MenuAcciones } from "@/components/ui/MenuAcciones";
import { ButtonLink } from "@/components/ui/Button";
import { EnlaceKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { EmptyState } from "@/components/ui/EmptyState";
import { esFalta, esFiltroEstado, esOrden, FILTROS_ESTADO, type Falta, type Orden } from "@/features/products/filtro";
import { listarProductos } from "@/features/products/repositorio";
import { actividadDeProductos, productosQueNoSeMueven } from "@/features/profit/parados";
import { DineroParado } from "@/features/profit/ui/PiezasCuadre";
import { AcomodarCategorias } from "@/features/products/ui/AcomodarCategorias";
import { AvisoCreado } from "@/features/products/ui/AvisoCreado";
import { ListaProductos as ListaProductosVista } from "@/features/products/ui/ListaProductos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";

export const metadata: Metadata = { title: textos.productos.titulo };

export default function Page({ searchParams }: PageProps<"/productos">) {
  return (
    <>
      <AvisoCreado />
      <ListaProductos searchParams={searchParams} />
    </>
  );
}

async function ListaProductos({ searchParams }: Pick<PageProps<"/productos">, "searchParams">) {
  const params = await searchParams;
  const texto = typeof params.q === "string" ? params.q.slice(0, 80) : "";
  const estado = esFiltroEstado(String(params.estado)) ? (String(params.estado) as (typeof FILTROS_ESTADO)[number]) : "todos";

  const categoria = typeof params.categoria === "string" ? params.categoria.slice(0, 40) : "";
  const orden: Orden = esOrden(String(params.orden)) ? (String(params.orden) as Orden) : "recientes";
  const faltaPedida: Falta | undefined = esFalta(String(params.falta)) ? (String(params.falta) as Falta) : undefined;
  const abrirParados = params.parados === "1";
  const { supabase, negocio } = await negocioActual();
  // La actividad (para los parados) no depende de la lista: se pide a la vez. Si falla, se reintenta al usarla.
  const actividad = negocio.puedeGestionar ? actividadDeProductos(supabase, negocio.id).catch(() => null) : undefined;
  const todos = await listarProductos(supabase, negocio.id, negocio.puedeGestionar);
  // Las del filtro son las del negocio que tienen productos, en el orden que la persona les dio
  const enUso = new Set(todos.flatMap((p) => (p.categoria ? [p.categoria] : [])));
  const categorias = (await listarCategorias(supabase, negocio.id)).map((c) => c.nombre).filter((n) => enUso.has(n));
  if (!todos.length) {
    return (
      <>
        <EmptyState
          pantalla
          kori="celular"
          titulo={textos.productos.vacioTitulo}
          texto={textos.productos.vacioTextoImportar}
          accion={
            <div className="flex flex-wrap justify-center gap-3">
              <ButtonLink href="/productos/importar" variante="mango" icono="hoja">
                {textos.productos.importar.botonVacio}
              </ButtonLink>
              <MenuNuevoProducto conBoton="secundario" />
            </div>
          }
        />
      </>
    );
  }

  // Productos que todavía no tienen una categoría del catálogo (una por producto, no por variante)
  const sinCategoria = negocio.puedeGestionar ? new Set(todos.filter((p) => !p.categoria).map((p) => p.grupo ?? p.id)).size : 0;

  // Solo quien ve los costos: sin ellos no se sabe cuánto dinero hay parado
  const parados = negocio.puedeGestionar ? await productosQueNoSeMueven(supabase, negocio.id, todos, new Date(), actividad) : null;

  return (
    <>
      <PageHeader
        titulo={textos.productos.titulo}
        accion={
          negocio.puedeGestionar ? (
            <>
              {/* En celular: lo principal ancho y lo demás guardado en el menú "⋯" */}
              <div className="flex w-full items-center gap-2 md:hidden">
                <MenuNuevoProducto className="flex-1" />
                <MenuAcciones
                  etiqueta={textos.productos.buscar.masAcciones}
                  acciones={[
                    { etiqueta: textos.productos.form.varios.fotos, icono: "camara", href: "/productos/lote" },
                    { etiqueta: textos.productos.form.varios.importar, icono: "hoja", href: "/productos/importar" },
                    { etiqueta: textos.categorias.entrada, icono: "categorias", href: "/productos/categorias" },
                    { etiqueta: textos.promociones.entrada, icono: "etiqueta", href: "/productos/promociones" },
                    ...(negocio.actividad === "compro_vendo" ? [] : [{ etiqueta: textos.productos.materiales.entrada, icono: "caja" as const, href: "/productos/materiales" as const }]),
                  ]}
                />
              </div>
              <div className="hidden flex-wrap items-center gap-2 md:flex">
                <EnlaceKora href="/productos/categorias">
                  <Icon nombre="categorias" className="size-4" />
                  {textos.categorias.entrada}
                </EnlaceKora>
                <EnlaceKora href="/productos/promociones">
                  <Icon nombre="etiqueta" className="size-4" />
                  {textos.promociones.entrada}
                </EnlaceKora>
                {negocio.actividad !== "compro_vendo" && (
                  <EnlaceKora href="/productos/materiales">
                    <Icon nombre="caja" className="size-4" />
                    {textos.productos.materiales.entrada}
                  </EnlaceKora>
                )}
                <MenuAcciones
                  conTexto
                  etiqueta={textos.productos.form.entrada.mas}
                  acciones={[
                    { etiqueta: textos.productos.form.varios.fotos, icono: "camara", href: "/productos/lote" },
                    { etiqueta: textos.productos.form.varios.importar, icono: "hoja", href: "/productos/importar" },
                  ]}
                />
                <MenuNuevoProducto />
              </div>
            </>
          ) : undefined
        }
      />
      {(sinCategoria > 0 || (parados && parados.filas.length > 0)) && (
        <div className="mb-4 flex flex-col gap-3">
          {sinCategoria > 0 && <AcomodarCategorias sinCategoria={sinCategoria} />}
          {parados && parados.filas.length > 0 && (
            <DineroParado
              id="parados"
              abierto={abrirParados}
              fotos={Object.fromEntries(todos.map((p) => [p.id, p.fotos[0]]))}
              productos={parados.filas}
              total={parados.total}
              pctDelInventario={parados.pctDelInventario}
              inventario={parados.inventario}
              dias={parados.dias}
              sinCosto={parados.sinCosto}
            />
          )}
        </div>
      )}
      {!negocio.vitrinaActiva && (
        <p className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1 rounded-tarjeta border border-transparent bg-estado-aviso-fondo text-estado-aviso-texto px-4 py-3 text-sm ">
          {textos.productos.inventario.tiendaApagada}
          <Link href="/ajustes/tienda" className="font-medium text-primary underline-offset-2 hover:underline">
            {textos.productos.inventario.activarTienda}
          </Link>
        </p>
      )}
      <ListaProductosVista
        slug={negocio.slug}
        productos={todos.map((p) => ({ ...p, desglose: undefined }))}
        umbral={negocio.umbralPocoStock}
        textoInicial={texto}
        estadoInicial={estado}
        categorias={categorias}
        categoriaInicial={categorias.includes(categoria) ? categoria : ""}
        ordenInicial={orden}
        // "Sin costo" solo lo ve quien ve los costos
        faltaInicial={faltaPedida === "costo" && !negocio.puedeGestionar ? undefined : faltaPedida}
      />
    </>
  );
}
