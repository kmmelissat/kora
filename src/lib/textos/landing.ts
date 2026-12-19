export const landing = {
  titulo: "Kora | Sabé cuánto ganás con lo que vendés por Instagram",
  descripcion:
    "Para quienes venden por redes sociales: una tienda en línea con tu enlace, donde te compran, y tus cuentas claras con pedidos, cobros, ganancia y balance.",
  palabrasClave: [
    "Kora",
    "tienda en línea para emprendedores",
    "vender por Instagram",
    "pedidos por redes sociales",
    "ganancia por producto",
    "catálogo en línea",
    "El Salvador",
  ],
  entrar: "Entrar",
  irAlPanel: "Ir a mi panel",
  hero: {
    etiqueta: "Para quienes venden por redes",
    tituloInicio: "Sabé cuánto ganás",
    tituloMarca: "con lo que vendés por Instagram",
    nota: "Gratis en la beta",
  },
  // La portada con transformaciones (/): una escena por pregunta de quien llega
  escenas: {
    hero: {
      previa: "Sabé ",
      destacado: "cuánto ganás",
      linea2: "con lo que vendés",
      linea3: "por Instagram",
      apoyo: "Una tienda con tu enlace y tus cuentas claras, para quienes venden por Instagram y WhatsApp.",
    },
    // El botón de siempre: dice qué pasa al tocarlo (entrás a la lista, gratis mientras dura la beta)
    boton: "Quiero mi lugar · gratis en la beta",
    botonCorto: "Quiero mi lugar",
    enlaceEjemplo: "heykoraai.com/c/tu-tienda",
  },
  // La portada que se transforma al bajar: el chat se desborda y se vuelve un pedido, un enlace suelta tu tienda y la ganancia sube
  portada: {
    mensajes: [
      { texto: "¿precio del bolso?", hora: "9:12", lado: "cliente" },
      { texto: "$38. ¡Te lo aparto!", hora: "9:13", lado: "yo" },
      { texto: "ya te deposité, mandalo a Santa Ana", hora: "2:40", lado: "cliente" },
      { texto: "¿y la chaqueta en M?", hora: "2:41", lado: "cliente" },
      { texto: "Dame un momento, reviso 🙈", hora: "2:55", lado: "yo" },
      { texto: "¿cuánto es el envío??", hora: "8:03", lado: "cliente" },
      { texto: "¿me lo apartás para el viernes?", hora: "8:15", lado: "cliente" },
    ],
    orden: { antes: "Entre tanto chat,", previa: "¿cuánto ", destacado: "ganaste?" },
    // Lo que pasa hoy cuando todo vive en el chat y en la memoria
    notas: { titulo: "Hoy lo llevás así", lineas: ["Apartados en la memoria", "Precios que repetís una y otra vez", "¿Ganaste o perdiste? Ni idea"] },
    enlace: {
      etiqueta: "Tu tienda",
      titulo: "Un enlace.",
      destacado: "Toda tu tienda.",
      ruta: "/c/",
      ejemplo: "tu-tienda",
      frase: "Tus productos con inventario, donde te compran, te apartan o solo ven el catálogo.",
    },
    tablero: {
      etiqueta: "Tus pedidos",
      titulo: "Cada pedido sabe en qué paso va.",
      frase: "Apartá, vendé y cobrá con abonos. Si enviás, con tarifa por departamento y un enlace para que tu cliente siga su pedido.",
    },
    ganancia: {
      etiqueta: "Tus cuentas",
      titulo: "Con el costo real de cada producto.",
      frase: "Tus gastos y un balance con tu dinero, tus deudas y tu inventario.",
      ventas: "Ventas",
      costos: "Costos y gastos",
      ganancia: "Tu ganancia",
    },
  },
  // La historia que se cuenta al bajar: un teléfono fijo que cambia de pantalla con cada capítulo
  historia: {
    nav: { como: "Cómo funciona", preguntas: "Preguntas" },
    quien: {
      etiqueta: "Quién la hace",
      titulo: "Hecha en El Salvador, para quienes venden como vos",
      parrafos: [
        "La hacemos para quienes venden por Instagram y WhatsApp: que tengas tu tienda con enlace y sepas cuánto ganás, sin llevar todo en la memoria ni en cuadernos.",
      ],
      sello: "Hecho en El Salvador · Beta · ",
      panel: { titulo: "Cómo va hoy", filas: ["Tu tienda en línea", "Inventario", "Pedidos", "Envíos", "Ganancia"], listo: "Listo", pronto: "En preparación", filasPronto: ["Avisos automáticos por WhatsApp"] },
    },
    pie: "Hecho en El Salvador",
  },
  // Lo que se ve dentro de las piezas de la portada: datos de ejemplo, no de nadie. Los precios van en centavos.
  ejemplos: {
    productos: [
      { nombre: "Chaqueta negra M", precio: 2500, foto: "chaqueta-negra" },
      { nombre: "Set de brochas", precio: 1800, foto: "set-de-brochas" },
      { nombre: "Taza floral", precio: 1200, foto: "taza-floral" },
      { nombre: "Bolso de cuero", precio: 3800, foto: "bolso-de-cuero" },
      { nombre: "Aretes plateados", precio: 900, foto: "aretes-plateados" },
      { nombre: "Zapatillas blancas 38", precio: 4200, foto: "zapatillas-blancas" },
      { nombre: "Lip gloss", precio: 800, foto: "lip-gloss" },
      { nombre: "Cartera mini", precio: 1500, foto: "cartera-mini" },
      { nombre: "Gorra beige", precio: 1400, foto: "gorra-beige" },
      { nombre: "Vela de soya", precio: 700, foto: "vela-de-soya" },
      { nombre: "Collar dorado", precio: 1100, foto: "collar-dorado" },
      { nombre: "Blusa de lino", precio: 2000, foto: "blusa-de-lino" },
    ],
    pedidos: [
      { codigo: "#14", cliente: "Ana M.", producto: "Chaqueta negra M", precio: 2500, estado: "pagado" },
      { codigo: "#13", cliente: "Karla R.", producto: "Set de brochas", precio: 1800, estado: "enviado" },
      { codigo: "#12", cliente: "Luis P.", producto: "Taza floral", precio: 1200, estado: "preparando" },
      { codigo: "#11", cliente: "Sofía G.", producto: "Bolso de cuero", precio: 3800, estado: "pendiente" },
      { codigo: "#10", cliente: "Dani C.", producto: "Aretes plateados", precio: 900, estado: "entregado" },
      { codigo: "#9", cliente: "Mari V.", producto: "Zapatillas blancas 38", precio: 4200, estado: "pagado" },
    ],
    chat: [
      { texto: "Hola, ¿precio de la chaqueta?", lado: "cliente", hora: "9:12" },
      { texto: "$25", lado: "yo", hora: "9:14" },
      { texto: "Apartámela porfa 🙏", lado: "cliente", hora: "9:15" },
      { texto: "¿Hacés envíos a Santa Ana?", lado: "cliente", hora: "9:15" },
      { texto: "Sí, depende del departamento. Te confirmo", lado: "yo", hora: "9:31" },
      { texto: "Ya te deposité", lado: "cliente", hora: "2:40" },
      { texto: "¿Hay en M?", lado: "cliente", hora: "2:41" },
    ],
    pedidoDetalle: { titulo: "Pedido #14", pasos: ["Pendiente", "Pagado", "Preparando", "Enviado", "Entregado"], activo: 2, avanzar: "Pasar a Enviado" },
  },
  preguntas: {
    titulo: "Preguntas frecuentes",
    items: [
      { pregunta: "¿Cuánto cuesta?", respuesta: "Durante la beta no se cobra. Los precios se avisan antes del lanzamiento." },
      { pregunta: "¿Tengo que descargar algo?", respuesta: "No. Kora se usa desde el navegador del celular o de la compu, con tu correo. Si querés, la agregás a tu pantalla de inicio como una app." },
      { pregunta: "¿Necesito saber de cuentas?", respuesta: "No. Cargás cada producto con lo que te costó y Kora te dice cuánto ganaste." },
      {
        pregunta: "¿Sirve si vendo por WhatsApp?",
        respuesta:
          "Sí. Anotás pedidos de WhatsApp, Instagram o en persona, y tenés mensajes de cobro y de envío listos para mandar. Los avisos automáticos por WhatsApp todavía están en preparación.",
      },
      {
        pregunta: "¿Cómo me pagan mis clientes?",
        respuesta: "Como ya lo hacés: transferencia, efectivo o contra entrega. En Kora anotás cada pago, completo o por abonos, y el pedido queda al día. Kora no cobra por vos.",
      },
      {
        pregunta: "¿Sirve fuera de San Salvador?",
        respuesta: "Sí. Ponés tu tarifa de envío por departamento y cada pedido guarda el departamento, el municipio y la dirección de tu cliente.",
      },
      {
        pregunta: "¿Qué pasa con mis datos?",
        respuesta: "Tus datos solo los ven las personas de tu negocio y podés descargarlos cuando quieras desde Ajustes. Todo está en el aviso de privacidad.",
      },
    ],
    // Faltan estas dos respuestas (no hay dato confirmado); no se muestran hasta que Melissa las defina.
    pendientes: ["¿Cuándo me escriben?", "¿Hay comisión por venta?"],
    verPrivacidad: "Leer el aviso de privacidad",
  },
  cierre: {
    titulo: "Unite a la lista de espera",
    apoyo: "Estamos en beta. Te escribimos cuando haya un lugar para vos.",
    ticket: { etiqueta: "Pedido de lugar", titulo: "Tu lugar en la lista", pie: "Gracias por sumarte" },
  },
} as const;
