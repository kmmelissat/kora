/** Las pantallas calcadas de las carpetas de la landing. Datos de ejemplo: es la misma historia en todas (el pedido #12 de Karla). */
export const landingPantallas = {
  ejemplo: "Ejemplo",
  tienda: { enlace: "Tu enlace · /v/luna", nombre: "Luna Boutique", carrito: "Carrito · 1", quedan: "Quedan 3" },
  productos: {
    titulo: "Nuevo producto",
    leida: "✦ Kori leyó la foto",
    campos: [["Nombre", "Blusa lila manga globo"], ["Categoría", "Ropa › Blusas"]],
    cortos: [["Precio", "$15.00"], ["Te cuesta", "$8.00"]],
    tallas: ["S · 2", "M · 3", "L · 1"],
    boton: "Publicar",
  },
  cobros: {
    titulo: "Pedidos",
    porCobrar: ["Por cobrar", "$15.00"],
    filas: [
      { foto: "/landing/hero/blusa.png", quien: "Karla", que: "#12 · Blusa lila M · hoy", monto: "$15.00", estado: "Pagado", tono: "ok", pagado: 100 },
      { foto: "/landing/mercado/pijama.jpg", quien: "Sofi", que: "#11 · Pijama · ayer", monto: "$18.00", estado: "Debe $8", tono: "medio", pagado: 55 },
      { foto: "/landing/mercado/aretes.jpg", quien: "Ana", que: "#10 · Aretes · sáb 12", monto: "$7.00", estado: "Pendiente", tono: "falta", pagado: 0 },
    ],
  },
  envios: {
    titulo: "Seguimiento de tu pedido",
    pedido: "Luna Boutique · #12",
    pasos: [["Pedido recibido", "lun 9:14"], ["Pagado", "lun 9:20"], ["Enviado", "lun 16:05"], ["Entregado", "Llega mañana"]],
    hechos: 3,
    guia: ["Guía de la paquetera", "SV-48213"],
  },
  persona: {
    titulo: "Vender",
    caja: "Caja abierta",
    productos: [["/landing/mercado/aretes.jpg", "Aretes", "$7"], ["/landing/mercado/ramo.jpg", "Ramo", "$18"], ["/landing/mercado/pijama.jpg", "Pijama", "$9"]],
    carrito: [["1 × Aretes", "$7.00"], ["1 × Ramo", "$18.00"]],
    pago: ["Paga con $30.00", "Cambio $5.00"],
    boton: "Cobrar $25.00",
  },
  cuentas: {
    titulo: "Ganancia",
    mes: "Diciembre",
    total: ["Ganancia después de gastos", "$191.00"],
    semanas: [["S1", 46], ["S2", 100], ["S3", 62], ["S4", 24]] as [string, number][],
    filas: [["Ventas", "$486.00"], ["Costo de lo vendido", "− $231.00"], ["Gastos", "− $64.00"]],
  },
  kori: {
    titulo: "Kori",
    estado: "Tu ayudante",
    tu: "Le vendí la blusa lila M a Karla, ya me pagó",
    hecho: "Venta anotada · #12",
    filas: [["Blusa lila · M", "$15.00"], ["Ganaste", "$5.00"], ["Te quedan en M", "2"]],
    deshacer: "Deshacer",
    escribir: "Escribile a Kori…",
  },
} as const;
