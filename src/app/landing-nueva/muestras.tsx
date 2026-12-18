import type { ReactNode } from "react";
import { ListaMenuVertical } from "@/components/nav/ListaMenuVertical";
import { ajustesEscritorio, pestanas } from "@/components/nav/menu";
import { Logo } from "@/components/ui/Logo";
import { PedidosRecientes } from "@/features/home/ui/PedidosRecientes";
import { MarcaTienda } from "@/features/catalog/ui/MarcaTienda";
import { TarjetaDeVitrina } from "@/features/catalog/ui/TarjetaDeVitrina";
import { CifraPeriodo } from "@/features/home/ui/CifraPeriodo";
import { GraficoPeriodo } from "@/features/home/ui/GraficoPeriodo";
import { FOTO, type Muestras } from "@/features/landing/nueva/tipos";
import { ListaPedidos } from "@/features/orders/ui/ListaPedidos";
import { ProductosDelPedido } from "@/features/orders/ui/ProductosDelPedido";
import { ProgresoPedido } from "@/features/orders/ui/ProgresoPedido";
import type { Pedido } from "@/features/orders/repositorio";
import { LoQueTeDeja } from "@/features/products/ui/LoQueTeDeja";
import { VistaPreviaProducto } from "@/features/products/ui/VistaPreviaProducto";
import { textos } from "@/lib/textos";
import { landingNueva as t } from "@/lib/textos/landingNueva";
import { Inventario } from "./Inventario";

// Datos de ejemplo de una tienda inventada. La taza es el hilo: $15, costó $9 (montos en centavos).
const e = t.ejemplo;
const PRECIO = 1500;
const COSTO = 900;
const AHORA = new Date("2026-12-14T16:00:00Z");
const foto = (n: string) => `/landing/nueva/${n}.webp`;

const catalogo = [
  { codigo: 12, nombre: e.nombre, categoria: "Hogar", fotos: [FOTO], precio: PRECIO, quedan: 3 },
  { codigo: 8, nombre: "Aretes de perla", categoria: "Accesorios", fotos: [foto("aretes")], precio: 700, quedan: 9 },
  { codigo: 15, nombre: "Bolsa de manta", categoria: "Accesorios", fotos: [foto("bolsa")], precio: 1800, quedan: 5 },
  { codigo: 9, nombre: "Vela de soya", categoria: "Hogar", fotos: [foto("vela")], precio: 1000, quedan: 7 },
  { codigo: 21, nombre: "Maceta pintada", categoria: "Hogar", fotos: [foto("maceta")], precio: 1200, quedan: 2 },
  { codigo: 17, nombre: "Diadema con nudo", categoria: "Accesorios", fotos: [foto("diadema")], precio: 500, quedan: 8 },
];

const tarjeta = (p: (typeof catalogo)[number], prioridad: boolean) => (
  <TarjetaDeVitrina
    key={p.codigo}
    slug="barro-y-sol"
    umbral={3}
    envio={null}
    puedeComprar
    prioridad={prioridad}
    compacto
    p={{
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      fotos: p.fotos,
      precioMinimo: p.precio,
      precioMaximo: p.precio,
      disponibles: p.quedan,
      apartado: false,
      opciones: 1,
      modelos: [],
      precioAnterior: null,
      nuevo: false,
      estrellas: null,
      variantes: [],
      nombresOpciones: [],
    }}
  />
);

const vitrina = (prioridad: boolean) => (
  <MarcaTienda color={null}>
    <div className="bg-superficie text-texto">
      <div className="px-4 py-5">
        <p className="font-heading text-2xl">{e.tienda}</p>
        <p className="text-sm text-texto-2">{e.frase}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3">{catalogo.map((p, i) => tarjeta(p, prioridad && i < 3))}</div>
      </div>
    </div>
  </MarcaTienda>
);

const pedido = (codigo: number, cliente: string, i: number, extra: Partial<Pedido>): Pedido => ({
  id: String(codigo),
  codigo,
  canal: "instagram",
  estado: "pagado",
  total: catalogo[i].precio,
  descuento: 0,
  saldo: 0,
  venceEn: null,
  envioCobrado: 0,
  envioAbsorbido: 0,
  contraEntrega: false,
  creadoEn: AHORA,
  cliente,
  contacto: null,
  items: [{ codigo: catalogo[i].codigo, nombre: catalogo[i].nombre, cantidad: 1, precioFinal: catalogo[i].precio, foto: catalogo[i].fotos[0] }],
  ...extra,
});

const pedidos = [
  pedido(16, "Ana", 0, { estado: "pendiente", venceEn: new Date("2026-12-14T21:00:00Z"), saldo: PRECIO }),
  pedido(15, "Marce", 5, { canal: "vitrina" }),
  pedido(14, "Karla", 1, { canal: "whatsapp", estado: "preparando", saldo: 700 }),
  pedido(13, "Sofi", 3, { estado: "enviado" }),
  pedido(12, "Lucía", 2, { canal: "vitrina", estado: "entregado" }),
];

const cifra = (etiqueta: string, valor: string, corto: string, sube: boolean, icono: "moneda" | "caja", masEsMalo = false) => (
  <CifraPeriodo
    etiqueta={etiqueta}
    valor={valor}
    cambio={{ texto: corto, corto, sube }}
    contra="el mes pasado"
    masEsMalo={masEsMalo}
    href="/balance/detalle"
    icono={icono}
    color="bg-ficha-verde text-chip-texto-verde"
  />
);

const grafico = (
  <GraficoPeriodo
    subtitulo="Diciembre, por semana"
    puntos={[
      { etiqueta: "1–7", vendido: 128, gastos: 61, pedidos: 9 },
      { etiqueta: "8–14", vendido: 164, gastos: 70, pedidos: 11 },
      { etiqueta: "15–21", vendido: 141, gastos: 48, pedidos: 9 },
      { etiqueta: "22–28", vendido: 179, gastos: 75, pedidos: 12 },
    ]}
  />
);

/** La app por dentro: el menú lateral y una pantalla, con los componentes reales y datos de ejemplo. */
const marcoApp = (ruta: "/inicio" | "/pedidos", titulo: string, subtitulo: string, contenido: ReactNode) => (
  <div className="flex min-h-full bg-fondo text-texto">
    <aside className="flex w-60 shrink-0 flex-col gap-4 border-r border-linea bg-superficie p-4">
      <Logo />
      <ListaMenuVertical items={[...pestanas, ...ajustesEscritorio]} ruta={ruta} porAtender={3} slug="barro-y-sol" esDuena />
    </aside>
    <div className="flex min-w-0 flex-1 flex-col gap-4 p-6">
      <div>
        <h2 className="text-2xl font-semibold">{titulo}</h2>
        <p className="text-sm text-texto-2">{subtitulo}</p>
      </div>
      {contenido}
    </div>
  </div>
);

const nuevoPedido = pedido(17, "Dani", 0, { canal: "vitrina", estado: "pendiente", venceEn: new Date("2026-12-15T16:00:00Z"), saldo: PRECIO });

const heroInicio = marcoApp(
  "/inicio",
  "Inicio",
  "Así va diciembre en Barro y Sol.",
  <>
    <div className="grid grid-cols-3 gap-3">
      {cifra("Ganancia", "$274", "+12%", true, "moneda")}
      {cifra("Vendiste", "$612", "+18%", true, "moneda")}
      {cifra("Pedidos", "41", "+6", true, "caja")}
    </div>
    {grafico}
    <PedidosRecientes pedidos={[nuevoPedido, ...pedidos.slice(0, 3)]} />
  </>,
);

const heroPedidos = marcoApp("/pedidos", "Pedidos", "Todo lo que te han comprado y apartado.", <ListaPedidos pedidos={[nuevoPedido, ...pedidos.slice(0, 4)]} ahora={AHORA} puedeVender={false} mostrarEstado />);

export const muestras: Muestras = {
  heroTienda: <div className="h-full bg-superficie text-texto">{vitrina(true)}</div>,
  heroPedidos,
  heroInicio,
  producto: <MarcaTienda color={null}>{tarjeta(catalogo[0], true)}</MarcaTienda>,
  // Los recortes de "Funciones": la parte que importa de cada pantalla, que después se amplía
  catalogo: (
    <MarcaTienda color={null}>
      <div className="grid grid-cols-2 gap-3 rounded-3xl bg-superficie p-3 text-texto">{catalogo.slice(0, 2).map((p) => tarjeta(p, false))}</div>
    </MarcaTienda>
  ),
  vitrina: vitrina(true),
  tienda: <div className="overflow-hidden rounded-3xl">{vitrina(false)}</div>,
  ficha: (
    <VistaPreviaProducto soloFicha foto={FOTO} nombre={e.nombre} precio="$15.00" unidades={3} variantes={0} categoria={e.categoria}>
      <p className="text-sm text-texto-2">{e.descripcion}</p>
    </VistaPreviaProducto>
  ),
  lleva: <ProductosDelPedido pedido={pedido(16, "Ana", 0, {})} ganancia={{ monto: PRECIO - COSTO, estimada: false }} />,
  progreso: <ProgresoPedido estado="preparando" cobraAlEntregar={false} paquetera={false} listo={false} titulo={textos.estadosPedido.preparando} />,
  envio: <ProgresoPedido estado="preparando" cobraAlEntregar={false} paquetera listo titulo={e.recoge} ayuda={e.recogeAyuda} />,
  ganancia: (
    <LoQueTeDeja
      productos={[
        {
          id: "ejemplo",
          codigo: 12,
          nombre: e.nombre,
          descripcion: e.descripcion,
          categoria: e.categoria,
          marca: null,
          condicion: "nuevo",
          fotos: [FOTO],
          grupo: null,
          variante: null,
          precio: PRECIO,
          cantidad: 4,
          apartadas: 0,
          vendidas: 1,
          disponibles: 3,
          estado: "disponible",
          desglose: { compra: COSTO },
          costoUnitario: COSTO,
        },
      ]}
    />
  ),
  inventario: <Inventario />,
  pedidos: <ListaPedidos pedidos={[pedidos[2], pedidos[0]]} ahora={AHORA} puedeVender mostrarEstado />,
  balance: (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-3">
        {cifra("Ganancia", "$274", "+12%", true, "moneda")}
        {cifra("Vendiste", "$612", "+18%", true, "moneda")}
      </div>
      <GraficoPeriodo
        subtitulo="Diciembre, por semana"
        puntos={[
          { etiqueta: "1–7", vendido: 128, gastos: 61, pedidos: 9 },
          { etiqueta: "8–14", vendido: 164, gastos: 70, pedidos: 11 },
          { etiqueta: "15–21", vendido: 141, gastos: 48, pedidos: 9 },
          { etiqueta: "22–28", vendido: 179, gastos: 75, pedidos: 12 },
        ]}
      />
    </div>
  ),
};
