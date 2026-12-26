export const ayuda = {
  titulo: "Ayuda",
  descripcion: "Respuestas cortas a lo que más se pregunta. Si no está aquí, escríbele a Kori.",
  ruta: "/ayuda",
  enlace: "Ayuda",
  enlaceTexto: "Preguntas frecuentes sobre cómo usar Kora.",
  heroEtiqueta: "Kori te explica",
  heroTitulo: "¿En qué te ayudo?",
  hablarConKori: "Pregúntale a Kori",
  atajosTitulo: "Lo más buscado",
  grupos: [
    { id: "productos", titulo: "Tus productos", temas: ["producto_nuevo", "importar", "variantes", "categorias", "kori_foto"] },
    { id: "ventas", titulo: "Cobrar y enviar", temas: ["apartado_vitrina", "cobrar", "pagar_pedido", "datos_de_pago", "envios_config", "seguimiento"] },
    { id: "vitrina", titulo: "Tu tienda en línea", temas: ["vitrina", "explorar"] },
    { id: "negocio", titulo: "Tu negocio", temas: ["ganancia", "balance", "saldo_inicial", "deuda", "cuota_deuda", "gastos_fijos", "actividad", "permisos", "equipo", "exportar"] },
    { id: "kori", titulo: "Hablar con Kori", temas: ["asistente", "deshacer"] },
  ],
  cierreTitulo: "¿No encuentras lo que buscas?",
  cierreTexto: "Escríbele a Kori como le escribirías a alguien que te ayuda: aparta, cobra o pregúntale cuánto ganaste.",
  cierreAccion: "Hablar con Kori",
  cierreTituloFuera: "¿Quieres que Kori te ayude en tu negocio?",
  cierreTextoFuera: "Crea tu cuenta con Google o con tu correo.",
  empezar: "Empezar",
  /** Preguntas que se muestran como atajos cuando el chat está vacío y la pantalla no tiene las suyas */
  atajos: ["producto_nuevo", "cobrar", "ganancia", "vitrina"],
  preguntas: [
    {
      id: "producto_nuevo",
      enlace: { href: "/productos/nuevo", etiqueta: "Agregar un producto" },
      donde: ["/productos", "/inicio"],
      pregunta: "¿Cómo agrego un producto?",
      respuesta:
        "Toca el botón + y elige Nuevo producto. Con el nombre y el precio ya queda; el costo lo puedes poner después. Si subes una foto, \"Completar con la foto\" te propone nombre, descripción y categoría para que los corrijas. Si ya tienes una lista en Excel, usa Importar en Productos.",
    },
    {
      id: "importar",
      enlace: { href: "/productos/importar", etiqueta: "Importar productos" },
      donde: ["/productos", "/productos/importar"],
      pregunta: "¿Cómo importo los productos que ya tengo en Excel?",
      respuesta:
        "En Productos toca Importar. Sube tu Excel o tu CSV, pega las filas o el enlace de Google Sheets. Además del nombre y el precio puedes traer descripción, condición y el resto de la ficha. Si el mismo producto va en varias filas con talla o color, Kora las junta como variantes. Si algo sale mal, hay un botón para deshacer.",
    },
    {
      id: "apartado_vitrina",
      enlace: { href: "/ajustes/tienda", etiqueta: "Ajustes de tu tienda" },
      donde: ["/pedidos"],
      pregunta: "¿Qué pasa cuando alguien aparta desde mi tienda en línea?",
      respuesta:
        "El producto deja de estar disponible al instante y el cliente ve tus datos de pago y el tiempo que tiene para pagar. Si no paga a tiempo, el apartado vence solo y el producto vuelve a estar disponible. El plazo y el límite por persona se cambian en Mi tienda.",
    },
    {
      id: "cobrar",
      enlace: { href: "/pedidos", etiqueta: "Ir a Pedidos" },
      donde: ["/pedidos"],
      pregunta: "¿Cómo le cobro a un cliente?",
      respuesta:
        "Abre el pedido y toca Copiar mensaje de cobro: arma el total, tus datos de pago y el plazo, listo para pegar en el chat. Cuando pague, registra el pago o el abono en el mismo pedido. Los datos de pago se cargan en Mi tienda, en la pestaña Pagos.",
    },
    {
      id: "ganancia",
      enlace: { href: "/balance", etiqueta: "Ver Gestión" },
      donde: ["/balance", "/movimientos"],
      pregunta: "¿Cómo sé cuánto gané?",
      respuesta:
        "En Gestión, en el Resumen, ves cuánto ganaste en el periodo: lo vendido menos lo que costaron los productos y menos tus gastos. Si a algún producto le falta el costo, la ganancia aparece como estimada. Solo la ven quien es titular y quien administra.",
    },
    {
      id: "balance",
      enlace: { href: "/balance/detalle", etiqueta: "Ver el Balance" },
      donde: ["/balance"],
      pregunta: "¿Qué es el Balance y cuánto vale mi negocio?",
      respuesta:
        "El Balance es lo que tienes y lo que debes: suma lo que tienes (el dinero de tus cuentas, lo que te deben y tu mercadería a lo que te costó) y le resta lo que debes. Lo que queda es lo que es tuyo hoy. Las tarjetas de crédito cuentan como lo que debes. Un préstamo sube lo que tienes y también lo que debes, así que no cambia lo que es tuyo. Lo que es tuyo sube cuando vendes con ganancia y baja cuando gastas. Lo ven quien es titular y quien administra.",
    },
    {
      id: "saldo_inicial",
      enlace: { href: "/balance/detalle", etiqueta: "Poner mi saldo" },
      donde: ["/balance"],
      pregunta: "¿Cómo pongo cuánto dinero tengo y cómo armo mis cuentas?",
      respuesta:
        "En Balance, en «Tus cuentas», toca Poner saldo inicial en cada cuenta y escribe cuánto hay hoy. Con Agregar cuenta sumas las que uses (caja, banco, billetera). El saldo inicial se pone una sola vez: desde ahí sube con lo que cobras y baja con lo que gastas y pagas. Si un día no calza con lo que hay de verdad, toca Ajustar saldo, escribe lo que hay y por qué la diferencia: queda anotado como ajuste. Para pasar dinero de una cuenta a otra, por ejemplo de la caja al banco, usa Mover dinero: no cuenta como ingreso ni gasto.",
    },
    {
      id: "deuda",
      enlace: { href: "/balance/detalle", etiqueta: "Anotar una deuda" },
      donde: ["/balance"],
      pregunta: "¿Cómo anoto una deuda, un préstamo o un crédito?",
      respuesta:
        "En Gestión, en Balance, toca Anotar lo que debes. Elige si es deuda, préstamo o crédito, a quién se lo debes y cuánto. Si te prestaron dinero y lo recibiste, elige en qué cuenta entró para que ese saldo suba. Cada vez que pagues, toca Abonar y elige de dónde sale el dinero. Pagar una deuda no es un gasto: no baja tu ganancia.",
    },
    {
      id: "cuota_deuda",
      enlace: { href: "/balance/detalle", etiqueta: "Ver mis deudas" },
      donde: ["/balance"],
      pregunta: "¿Cómo guardo la cuota de una deuda que pago cada mes?",
      respuesta:
        "Al anotar la deuda, o con Editar si ya la tienes, completa la cuota: cuánto pagas cada vez, cuántas cuotas son y qué día del mes toca. Kora te muestra cuántas cuotas faltan y cuándo toca pagar, y al abonar ya te pone el monto de la cuota. Puedes cambiarla cuando quieras.",
    },
    {
      id: "gastos_fijos",
      enlace: { href: "/movimientos", etiqueta: "Ver mis gastos fijos" },
      donde: ["/movimientos"],
      pregunta: "¿Cómo anoto un gasto que pago todos los meses, como el alquiler?",
      respuesta:
        "En Movimientos, toca Registrar gasto, elige «Cada mes» en «¿Cuándo?», y escribe qué es, cuánto cuesta, la categoría y qué día del mes se paga. Desde ahí Kora lo registra solo cada mes, y tu ganancia ya lo descuenta. Cuenta desde hoy: si este mes ya lo pagaste, anótalo aparte como un gasto normal. Si un mes es más corto, se registra el último día. Puedes editar el monto, pausarlo o quitarlo; lo que ya se registró se queda.",
    },
    {
      id: "actividad",
      enlace: { href: "/ajustes/tienda", etiqueta: "Ajustes de tu tienda" },
      donde: ["/ajustes", "/productos/nuevo"],
      pregunta: "¿Vendo lo que produzco o lo que compro? ¿Cambia algo?",
      respuesta:
        "Sí. En Ajustes, en Mi tienda, pestaña Ventas, elige qué haces: compro y vendo, produzco o las dos cosas. Si produces, el costo de cada producto se arma con Materiales y Mano de obra; si revendes, con lo que te costó, el envío y la importación.",
    },
    {
      id: "asistente",
      donde: [],
      pregunta: "¿Qué le puedo decir al asistente?",
      respuesta:
        "Escríbele como a alguien que te ayuda: \"aparta la chaqueta para @ana\", \"vendí 2 llaveros en persona\", \"ya pagó Ana\", \"gasté $5 en bolsas\" o \"¿cuánto gané esta semana?\". Si escribes \"ayuda\" te muestra más ejemplos.",
    },
    {
      id: "deshacer",
      donde: [],
      pregunta: "¿Puedo deshacer algo que registré?",
      respuesta:
        "Sí. Con el asistente escribe \"deshacer\" y se revierte lo último que hizo. Un pedido también se puede cancelar mientras no esté entregado, y las unidades vuelven a estar disponibles.",
    },
    {
      id: "seguimiento",
      enlace: { href: "/pedidos", etiqueta: "Ir a Pedidos" },
      donde: [],
      pregunta: "¿Cómo le mando a un cliente el seguimiento de su pedido?",
      respuesta:
        "En el pedido, en la parte de Envío, guarda cómo se entrega y toca Copiar mensaje de envío: lleva un enlace donde el cliente ve el estado sin escribirte. El enlace no muestra sus datos ni los precios.",
    },
    {
      id: "permisos",
      enlace: { href: "/ajustes/equipo", etiqueta: "Ver el equipo" },
      donde: [],
      pregunta: "¿Quién puede ver mis costos y mi ganancia?",
      respuesta:
        "Solo quien es titular y quien administra. Quien está en Ventas puede registrar ventas, apartados y pagos, pero no ve costos ni ganancias.",
    },
    {
      id: "exportar",
      enlace: { href: "/ajustes", etiqueta: "Ir a Ajustes" },
      donde: ["/ajustes"],
      pregunta: "¿Puedo llevarme mis datos?",
      respuesta:
        "Sí. En Ajustes, en Exportar datos, descargas tus productos, pedidos, clientes y gastos en un archivo que abre Excel o Google Sheets.",
    },
    {
      id: "variantes",
      enlace: { href: "/productos/nuevo", etiqueta: "Agregar un producto" },
      donde: ["/productos/nuevo"],
      pregunta: "¿Cómo vendo un producto con tallas o colores?",
      respuesta:
        "En Nuevo producto abre la sección de variantes y escribe las opciones, por ejemplo modelos y colores. Kora arma las combinaciones y cada una lleva su precio, su costo y sus unidades. En la tienda en línea tu cliente elige la que quiere. Si ya las tienes en Excel, impórtalas: repite el nombre del producto y cambia la talla o el color en cada fila.",
    },
    {
      id: "vitrina",
      enlace: { href: "/ajustes/tienda", etiqueta: "Ajustes de tu tienda" },
      donde: ["/inicio", "/productos"],
      pregunta: "¿Cómo comparto mi tienda en línea?",
      respuesta:
        "En el menú, toca Copiar enlace en Mi tienda en línea y pégalo en tu perfil o en tus chats. Ahí tus clientes ven lo disponible y pueden comprar o apartar sin escribirte primero.",
    },
    {
      id: "explorar",
      enlace: { href: "/ajustes/tienda", etiqueta: "Ajustes de tu tienda" },
      donde: ["/ajustes"],
      pregunta: "¿Mis productos salen en el Marketplace?",
      respuesta:
        "Solo si tú quieres. En Mi tienda está el interruptor del Marketplace y empieza apagado. Cuando lo prendes, tus productos aparecen junto a los de otras tiendas.",
    },
    {
      id: "kori_foto",
      donde: ["/productos/nuevo", "/productos"],
      pregunta: "¿Cómo me ayuda Kori con las fotos?",
      respuesta:
        "Sube o saca la foto en Nuevo producto y Kori la lee: te propone nombre, categoría, marca y descripción. Tú corriges lo que haga falta, y si no te gusta, toca Deshacer. El precio y el costo siempre los pones tú.",
    },
    {
      id: "datos_de_pago",
      enlace: { href: "/ajustes/tienda?seccion=pagos", etiqueta: "Datos de pago" },
      donde: ["/ajustes", "/pedidos"],
      pregunta: "¿Dónde pongo mis datos de pago?",
      respuesta:
        "En Ajustes, en Mi tienda, pestaña Pagos. Prende los métodos con los que cobras (transferencia, efectivo o contra entrega) y escribe los datos de cada uno. Salen en cada mensaje de cobro. Solo quien es titular puede cambiarlos.",
    },
    {
      id: "envios_config",
      enlace: { href: "/ajustes/tienda?seccion=envios", etiqueta: "Envíos" },
      donde: ["/ajustes", "/pedidos"],
      pregunta: "¿Dónde configuro mis envíos?",
      respuesta:
        "En Ajustes, en Mi tienda, pestaña Envíos. Ahí dices si se puede recoger en la tienda, a qué departamentos entregas y cuánto cobras por el envío (una tarifa para todos, o distinta en algún departamento). Que Kora gestione tus envíos con una paquetera viene pronto. Solo quien es titular puede cambiarlo.",
    },
    {
      id: "pagar_pedido",
      enlace: { href: "/pedidos", etiqueta: "Ir a Pedidos" },
      donde: ["/pedidos"],
      pregunta: "¿Cómo marco que un cliente ya pagó?",
      respuesta:
        "En Pedidos toca Marcar pagado en la fila del pedido y elige cómo pagó. Si pagó solo una parte, abre el pedido y registra un abono. También le puedes escribir al asistente: \"ya pagó Ana\".",
    },
    {
      id: "equipo",
      enlace: { href: "/ajustes/equipo", etiqueta: "Ir a Equipo" },
      donde: ["/ajustes"],
      pregunta: "¿Cómo invito a alguien a mi equipo?",
      respuesta:
        "En Ajustes, en Equipo, creas un enlace de invitación y eliges el rol. El enlace sirve una sola vez y vence a los 7 días. Desde ahí también cambias roles o quitas el acceso.",
    },
    {
      id: "categorias",
      donde: ["/productos/nuevo", "/productos"],
      pregunta: "¿Cómo organizo mis productos en categorías?",
      respuesta:
        "Las categorías son una lista fija de Kora, la misma para todas las tiendas: al crear o editar un producto eliges el rubro y después la categoría (por ejemplo, Belleza y Brochas y esponjas). Así tus productos aparecen en el lugar correcto del Marketplace. Si subes una foto, Kora te propone la categoría.",
    },
  ],
} as const;
