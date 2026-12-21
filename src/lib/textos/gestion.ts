export const gestion = {
  titulo: "Balance",
  descripcion:
    "Todo el contexto de tu negocio: qué tenés, qué debés y cuánto vale hoy.",
  descripciones: {
    movimientos:
      "Los cobros, los gastos y otros movimientos de tu dinero, en orden.",
    cuadre:
      "Lo que ganaste y tu balance de hoy: qué tenés, qué debés y cuánto es tuyo.",
  },
  movimientos: "Movimientos",
  cuadre: {
    etiqueta: "Detalle",
    titulo: "Balance",
    descripcion:
      "Tu balance: lo que tenés, lo que debés y lo que de verdad vale tu negocio.",
    soloDuena: "El balance es solo para quien es titular y quien administra.",
    patrimonioTitulo: "Lo que es tuyo hoy",
    patrimonioAyuda:
      "Lo que valdría tu negocio si hoy cobraras todo y pagaras tus deudas.",
    ecuacion: {
      tenes: "Lo que tenés",
      debes: "Lo que debés",
      tuyo: "Lo que es tuyo",
    },
    activosTitulo: "Lo que tenés",
    activosAyuda:
      "Dinero y cosas que valen dinero. En el balance se llaman activos.",
    pasivosTitulo: "Lo que debés",
    pasivosAyuda:
      "Dinero que le tenés que devolver a alguien. En el balance se llaman pasivos.",
    total: "Total",
    partes: {
      dinero: "Dinero",
      porCobrar: "Por cobrar",
      inventario: "Inventario a costo",
    },
    partesAyuda: {
      dinero: "Lo que hay en tus cuentas: la caja, el banco, las billeteras.",
      porCobrar: "Lo que tus clientes todavía te deben.",
      inventario:
        "Lo que te costó lo que tenés para vender, no lo que vale al venderlo.",
    },
    tiposAyuda: {
      deuda: "Lo que le debés a alguien, por ejemplo mercadería que te fiaron.",
      prestamo: "Dinero que te prestaron y todavía no devolviste.",
      credito: "Lo que debés de un crédito o de una tarjeta del negocio.",
    },
    comoLeer: {
      titulo: "¿Cómo leo esto?",
      pregunta:
        "El balance responde una pregunta: si hoy cobraras todo y pagaras todo lo que debés, ¿cuánto te quedaría?",
      pasos: {
        suma: (monto: string) =>
          `Sumá lo que tenés: ${monto}. Es el dinero de tus cuentas, lo que te deben y tu mercadería a lo que te costó.`,
        resta: (monto: string) =>
          `Restá lo que debés: ${monto}. Son tus deudas, préstamos y créditos que todavía no pagaste.`,
        queda: (monto: string) => `Lo que queda es tuyo: ${monto}.`,
      },
      notas: [
        "Si te prestan dinero, sube lo que tenés y también lo que debés, así que lo que es tuyo no cambia.",
        "Lo que es tuyo sube cuando vendés con ganancia y baja cuando gastás.",
        "Lo que pagás por mercadería baja tus cuentas solo si en ese momento elegís de dónde salió el dinero. Si un saldo no calza con lo que hay, ajustalo.",
      ],
    },
    inventarioSinCosto: (n: number) =>
      n === 1
        ? "1 producto no tiene costo cargado y no está sumado."
        : `${n} productos no tienen costo cargado y no están sumados.`,
  },
  cuentas: {
    titulo: "Tus cuentas",
    tarjetaAyuda:
      "Lo que tenés en cada una. Si algo no cuadra con lo que hay de verdad, ajustá el saldo.",
    principal: "Principal",
    principalAyuda:
      "Lo que se cobra o se paga sin elegir cuenta cae en la principal de su tipo.",
    tipos: { efectivo: "Efectivo", transferencia: "Banco o billetera" },
    agregar: "Agregar cuenta",
    nuevaTitulo: "Cuenta nueva",
    editar: "Editar",
    editarTitulo: (nombre: string) => `Editar ${nombre}`,
    nombre: "Nombre",
    nombrePlaceholder: "Ej. Banco Agrícola, Tigo Money, Caja chica",
    tipo: "¿Qué es?",
    tipoAyuda: {
      efectivo: "Dinero en mano: una caja, un sobre, lo que andás encima.",
      transferencia: "Una cuenta del banco o una billetera como Tigo Money.",
    },
    hacerPrincipal: "Usarla como principal",
    hacerPrincipalAyuda: (tipo: string) =>
      `Lo que se cobre o pague en ${tipo} sin elegir cuenta va a esta.`,
    archivar: "Archivar cuenta",
    archivarAyuda:
      "Deja de aparecer para elegir. Lo que ya se guardó en ella no cambia.",
    archivarConSaldo: (monto: string) =>
      `Para archivarla, primero pasá los ${monto} que tiene a otra cuenta.`,
    noArchivarPrincipal:
      "Es la principal: elegí otra como principal para poder archivarla.",
    crear: "Crear cuenta",
    guardar: "Guardar",
    guardando: "Guardando…",
    creada: "Cuenta creada.",
    guardada: "Cuenta guardada.",
    archivada: "Cuenta archivada.",
    errorNombre: "Escribile un nombre de hasta 40 letras.",
    errorTipo: "Elegí si es efectivo o banco.",
    errorRepetida: "Ya tenés una cuenta con ese nombre.",
    errorSinSql:
      "Para tener varias cuentas falta correr cuentas.sql en Supabase.",
    errorPermiso:
      "Solo quien es titular o administra puede cambiar las cuentas.",
    errorGeneral: "No pudimos guardar la cuenta. Intentalo de nuevo.",
    mover: {
      boton: "Mover dinero",
      titulo: "Mover dinero entre cuentas",
      ayuda:
        "Por ejemplo, depositar la caja en el banco. No es ingreso ni gasto: baja una cuenta y sube la otra.",
      desde: "Sale de",
      hacia: "Entra a",
      monto: "Cuánto",
      nota: "Nota (opcional)",
      guardar: "Mover",
      listo: (monto: string, desde: string, hacia: string) =>
        `Moviste ${monto} de ${desde} a ${hacia}.`,
      errorCuentas:
        "Elegí de qué cuenta sale y a cuál entra; tienen que ser distintas.",
      errorMonto: "Escribí cuánto, por ejemplo 50 o 25.50.",
      errorExcede: (cuenta: string, monto: string) =>
        `En ${cuenta} hay ${monto}.`,
      errorGeneral: "No pudimos mover el dinero. Intentalo de nuevo.",
    },
  },
  saldo: {
    empezaPor:
      "Contá lo que tenés en esta cuenta en este momento y escribilo, aunque ya hayas registrado ventas o gastos. Esos movimientos ya están dentro de esa cantidad: desde ahora Kora suma solo lo que entre y salga después.",
    saldoInicial: "Cuánto tenés ahora",
    guardarInicial: "Guardar saldo inicial",
    actualizado: "Se actualiza solo con tus cobros, gastos y pagos de deudas.",
    ajustar: "Ajustar saldo",
    ponerInicial: "Poner lo que tengo hoy",
    sinSaldoFila: "Falta tu saldo de hoy",
    ajusteTitulo: (lugar: string) => `Ajustar saldo de ${lugar}`,
    inicialTitulo: (lugar: string) => `Saldo inicial de ${lugar}`,
    ajusteAyuda: (esperado: string) =>
      `Según Kora hay ${esperado}. Contá lo que hay de verdad y Kora anota la diferencia como un ajuste.`,
    motivo: "¿Por qué la diferencia?",
    motivoPlaceholder: "Ej. un cambio que di de más, gasto que no anoté",
    errorMotivo: "Escribí por qué ajustás, así queda claro después.",
    cuadro: "Ya cuadraba: no había diferencia.",
    faltaban: (monto: string) =>
      `Faltaban ${monto}. Quedó anotado como ajuste.`,
    sobraban: (monto: string) =>
      `Sobraban ${monto}. Quedó anotado como ajuste.`,
    loQueHay: "Lo que hay de verdad",
    guardarAjuste: "Ajustar saldo",
    guardando: "Guardando…",
    cancelar: "Cancelar",
    listoInicial: "Saldo inicial guardado.",
    listoAjuste: "Saldo ajustado.",
    errorMonto:
      "Escribí cuánto hay, por ejemplo 120 o 85.50. Si no hay nada, escribí 0.",
    errorLugar: "Elegí una cuenta.",
    errorPermiso: "Tu rol no puede cambiar los saldos.",
    errorYaTiene: "Esa cuenta ya tiene saldo inicial. Usá Ajustar.",
    errorGeneral: "No pudimos guardar el saldo. Intentalo de nuevo.",
  },
  fijos: {
    titulo: "Gastos fijos",
    resumen: (total: string) => `Tus gastos fijos suman ${total} al mes`,
    cuando: "¿Cuándo?",
    unaVez: "Una vez",
    cadaMesOpcion: "Cada mes",
    cuandoAyuda:
      "Kora lo registra solo ese día de cada mes, desde hoy. Si el mes es más corto, cae el último día. Si ya lo pagaste este mes, anotalo aparte como gasto de una vez.",
    editarTitulo: (nombre: string) => `Editar ${nombre}`,
    editar: "Editar",
    cerrar: "Cerrar",
    nombre: "Qué es",
    nombrePlaceholder: "Alquiler del local, internet, plan de la tienda…",
    monto: "Cuánto es cada mes",
    categoria: "Categoría",
    dia: "Día del mes que se paga",
    diaPlaceholder: "5",
    diaAyuda:
      "Si el mes es más corto, se registra el último día. Por ejemplo, un 31 cae el 28 en febrero.",
    metodo: "¿Con qué lo pagás?",
    sinMetodo: "Sin método",
    metodoAyuda:
      "Si lo elegís, el gasto baja ese saldo en el Balance. Si no, queda sin método.",
    desdeHoy:
      "Cuenta desde hoy: no se registran meses anteriores. Si ya pagaste este mes, anotalo aparte como un gasto normal.",
    guardar: "Guardar gasto fijo",
    guardarCambios: "Guardar cambios",
    guardando: "Guardando…",
    cadaMes: (dia: number) => `El día ${dia} de cada mes`,
    proximo: (fecha: string) => `Próximo: ${fecha}`,
    pausado: "En pausa",
    pausar: "Pausar",
    reanudar: "Reanudar",
    pausarAyuda:
      "Mientras esté en pausa no se registra. Al reanudarlo cuenta desde hoy.",
    quitar: "Quitar",
    quitarConfirmar:
      "¿Quitar este gasto fijo? Los gastos que ya se registraron se quedan; solo deja de repetirse.",
    listoCreado: "Gasto fijo anotado.",
    listoEditado:
      "Cambios guardados. Valen desde el próximo mes que se registre.",
    errorNombre: "Escribí qué es, por ejemplo alquiler.",
    errorMonto: "Escribí un monto mayor que cero, por ejemplo 150 o 25.50.",
    errorCategoria: "Elegí una categoría.",
    errorDia: "El día del mes tiene que ser un número del 1 al 31.",
    errorMetodo: "Elegí una cuenta, o dejalo sin método.",
    errorPermiso: "Tu rol no puede anotar gastos fijos.",
    errorGeneral: "No pudimos guardar el gasto fijo. Intentalo de nuevo.",
    errorEliminar: "No pudimos quitar el gasto fijo. Intentalo de nuevo.",
  },
  pasivos: {
    titulo: "Deudas, préstamos y créditos",
    agregar: "Anotar una deuda",
    formTitulo: "Anotar una deuda",
    cerrar: "Cerrar",
    tipo: "Qué es",
    tipos: { deuda: "Deuda", prestamo: "Préstamo", credito: "Crédito" },
    tiposAyuda: {
      deuda: "Algo que te fiaron o que le debés a alguien.",
      prestamo: "Dinero que te prestaron.",
      credito: "Un crédito del negocio.",
    },
    acreedor: "A quién le debés",
    acreedorPlaceholder: "Ej. Don Carlos, Banco, mamá",
    monto: "Cuánto es",
    montoPendiente: "Cuánto debés todavía",
    montoPendienteAyuda:
      "Si ya pagaste una parte antes de usar Kora, escribí solo lo que falta. Lo que pagues desde ahora lo anotás con Abonar.",
    montoPrestado: "Cuánto te prestaron",
    recibido: "¿Te entró dinero?",
    recibidoNo: "No me entró dinero",
    recibidoAyuda:
      "Si te prestaron dinero y lo recibiste, elegí dónde entró para que tu saldo suba.",
    fechaLimite: "Fecha límite (opcional)",
    nota: "Nota (opcional)",
    guardar: "Guardar",
    guardando: "Guardando…",
    listo: "Anotado.",
    falta: (monto: string) => `Falta pagar ${monto}`,
    de: (monto: string) => `de ${monto}`,
    saldado: "Saldado",
    vence: (fecha: string) => `Vence el ${fecha}`,
    cuotaTitulo: "Cuota (si la pagás cada mes)",
    cuotaMonto: "Cuánto pagás cada vez",
    cuotaCuotas: "Cuántas cuotas son",
    cuotaDia: "Día del mes en que pagás",
    cuotaAyudaForm:
      "Opcional. Con esto Kora te muestra cuántas cuotas faltan y cuándo toca pagar, y llena el abono por ti.",
    cuotaResumen: (monto: string) => `Cuota de ${monto} al mes`,
    cuotasQuedan: (n: number) =>
      n === 1 ? "queda 1 cuota" : `quedan ${n} cuotas`,
    cuotaToca: (fecha: string) => `Toca pagar el ${fecha}`,
    editar: "Editar",
    editarTitulo: (acreedor: string) => `Editar ${acreedor}`,
    editarAyuda:
      "Podés cambiar a quién le debés, el monto, la fecha y la cuota. El tipo y dónde entró el dinero no se cambian: si estaban mal, quitá la deuda y anotala de nuevo.",
    guardarCambios: "Guardar cambios",
    cambiado: "Cambios guardados.",
    errorCuota: "Escribí la cuota como un monto, por ejemplo 50 o 25.50.",
    errorCuotas:
      "Escribí cuántas cuotas son, con un número entero, por ejemplo 12.",
    errorDia: "El día del mes debe ser un número del 1 al 31.",
    errorMontoBajo: (abonado: string) =>
      `Ya abonaste ${abonado}: el monto no puede ser menor.`,
    vencida: "Ya venció",
    vencePronto: "Vence en menos de 30 días",
    abonar: "Abonar",
    abonarTitulo: (acreedor: string) => `Abonar a ${acreedor}`,
    abonoMonto: "Cuánto pagás",
    abonoLugar: "¿De dónde sale?",
    guardarAbono: "Guardar abono",
    abonoListo: "Abono anotado.",
    quitar: "Quitar",
    quitarConfirmar: "¿Quitar esta deuda y sus abonos? No se puede deshacer.",
    quitado: "Quitado.",
    errorAcreedor: "Escribí a quién le debés.",
    errorMonto: "Escribí un monto válido, por ejemplo 100 o 25.50.",
    errorTipo: "Elegí qué es: deuda, préstamo o crédito.",
    errorFecha: "La fecha límite no es válida.",
    errorLugar: "Elegí de dónde sale el dinero.",
    errorExcede: "Es más de lo que falta pagar.",
    errorPermiso: "Tu rol no puede cambiar las deudas.",
    errorGeneral: "No pudimos guardar. Intentalo de nuevo.",
  },
  balance: {
    vacioTitulo: "Tu balance empieza con tu primera venta",
    vacioTexto:
      "Cuando vendás o registres un gasto, acá vas a ver lo que tenés, lo que debés y lo que de verdad vale tu negocio.",
    vacioAccion: "Hacer una venta",
    descripcion:
      "Tu situación financiera: lo que posee el negocio, lo que debe y cuánto vale hoy.",
    patrimonio: "Patrimonio neto",
    activos: "Activos",
    pasivos: "Pasivos",
    utilidad: "Utilidad del periodo",
    ayudas: {
      patrimonio:
        "Es lo que le queda al negocio después de pagar todas sus deudas: activos menos pasivos.",
      activos:
        "Todo lo que el negocio posee y tiene valor: efectivo, bancos, cuentas por cobrar e inventario.",
      pasivos:
        "Todo lo que el negocio debe: deudas, préstamos, créditos y tarjetas.",
      utilidad:
        "Lo que ganó el negocio en el periodo: ventas menos costo de los productos, descuentos, envíos y gastos.",
      agenda:
        "Tus cuentas por cobrar y por pagar en un solo orden, de la más urgente a la menos urgente.",
      efectivo:
        "Lo que hay en tus cuentas: caja, bancos y billeteras. Es el dinero disponible hoy.",
      porCobrar:
        "Lo que tus clientes aún te deben. Se vuelve efectivo cuando te pagan.",
      inventario:
        "La mercadería que tenés para vender, valorada a lo que te costó y no a su precio de venta.",
    },
    empieza: {
      titulo: "Empezá por acá",
      texto:
        "Contá cuánto tenés hoy en cada cuenta. Con eso Kora arma tu balance y desde ahí suma lo que entra y sale.",
      faltan: (n: number) =>
        n === 1 ? "Falta 1 cuenta" : `Faltan ${n} cuentas`,
    },
    resultados: {
      titulo: "Estado de resultados",
      ayuda:
        "Cómo le fue al negocio en el periodo: lo que vendiste, menos lo que costó venderlo y lo que gastaste.",
      estimada:
        "Algunas ventas no tienen costo registrado, así que la utilidad es un estimado. Agregá el costo a tus productos para afinarla.",
      bruta: "Utilidad bruta",
      brutaAyuda:
        "Lo que queda de las ventas después de restar el costo de los productos, los descuentos y el envío que pagaste vos. Todavía no descuenta tus gastos.",
    },
    agenda: {
      titulo: "Cobros y pagos pendientes",
      atencion: "Requieren atención",
      despues: "Más adelante",
      alDia: "Estás al día",
      vacio:
        "No tenés cuentas por cobrar ni por pagar. Si comprás a crédito o te prestan dinero, registralo y va a aparecer acá con su fecha.",
      cobra: (desde: string) => `Te debe desde el ${desde}`,
      debe: "Cuenta por pagar",
      tarjeta: "Tarjeta de crédito",
      cobrar: "Cobrar",
      sinContacto: "Sin teléfono",
    },
    cuentas: {
      titulo: "Efectivo y bancos",
      porCobrar: "Cuentas por cobrar",
      inventario: "Inventario a costo",
      totalActivos: "Total de activos",
    },
    utilidadTitulo: "Utilidad neta",
  },
  panorama: {
    heroTitulo: (periodo: string) => `Ganancia ${periodo}`,
    heroAyuda: "Lo que te dejó lo vendido, después de costos y gastos.",
    vendiste: "Vendiste",
    costoProductos: "Lo que costó lo que vendiste",
    descuentosMenos: "Descuentos que diste",
    envioMenos: "Envíos que pagaste vos",
    gastosMenos: "Tus gastos",
    costoCorto: "Costo",
    descuentosCorto: "Descuentos",
    envioCorto: "Envíos",
    gastosCorto: "Gastos",
    quedoTexto: "Ganancia",
    sinVentas:
      "Todavía no hay ventas en este periodo. Cuando cobres un pedido completo, la ganancia aparece acá.",
    ganancia: "Ganancia",
    comparacionMas: (monto: string, antes: string, pct: string) =>
      `+${monto} más que ${antes}${pct}`,
    comparacionMenos: (monto: string, antes: string, pct: string) =>
      `−${monto} menos que ${antes}${pct}`,
    comparacionIgual: (antes: string) => `Igual que ${antes}`,
    comparacionSinBase: (antes: string) =>
      `No hubo ganancia ${antes} para comparar`,
  },
  neto: {
    titulo: "Neto del periodo",
    ayuda:
      "Ingresos menos egresos de lo que ves en pantalla. Incluye préstamos, deudas, mercadería y ajustes, por eso puede no coincidir con tu ganancia.",
  },
  grafico: {
    titulo: "Ingresos y egresos",
    entro: "Ingresos",
    salio: "Egresos",
    fecha: "Día",
    semana: (desde: string, entro: string, salio: string) =>
      `Semana desde el ${desde}: ingresos ${entro}, egresos ${salio}`,
    dia: (dia: string, entro: string, salio: string) =>
      `${dia}: ingresos ${entro}, egresos ${salio}`,
    vacio: "Todavía no hay movimientos en este periodo para dibujar.",
  },
  tarjetas: {
    titulo: "Lo que pagás a crédito",
    ayuda:
      "Lo que pagás con una tarjeta no baja ninguna cuenta: sube lo que debés en ella. Cuando la pagás, baja la cuenta de donde sale y baja la deuda.",
    vacio:
      "Todavía no anotaste ninguna tarjeta. Agregala y elegila al pagar un gasto o la mercadería.",
    agregar: "Agregar tarjeta",
    editar: "Editar tarjeta",
    editarCorto: "Editar",
    etiqueta: "Crédito",
    nuevaTitulo: "Nueva tarjeta",
    editarTitulo: (nombre: string) => `Editar ${nombre}`,
    nombre: "Nombre",
    nombrePlaceholder: "Visa Banco Agrícola",
    diaCorte: "Día de corte",
    diaPago: "Día de pago",
    diasAyuda:
      "Opcionales. Del 1 al 31; Kora te muestra cuándo toca, no te cobra nada.",
    guardar: "Guardar cambios",
    crear: "Agregar tarjeta",
    guardando: "Guardando…",
    creada: "Tarjeta agregada.",
    guardada: "Tarjeta guardada.",
    archivar: "Quitar tarjeta",
    archivarAyuda:
      "Ya no sale para elegir, pero lo que se pagó con ella queda en tus movimientos.",
    archivada: "Tarjeta quitada.",
    archivarConDeuda: (monto: string) =>
      `Todavía debés ${monto}. Pagala primero para poder quitarla.`,
    enBalance: "Tarjetas de crédito",
    enBalanceAyuda:
      "Lo que pagaste con tarjeta y todavía no le pagaste a la tarjeta.",
    debes: "Debés",
    alDia: "Al día",
    corte: (fecha: string) => `Corta el ${fecha}`,
    pago: (fecha: string) => `Pagás el ${fecha}`,
    pagar: "Pagar",
    pagarTitulo: (nombre: string) => `Pagar ${nombre}`,
    pagarAyuda: (monto: string) =>
      `Debés ${monto}. El pago baja la cuenta que elijas y baja esta deuda.`,
    desdeQueCuenta: "¿De qué cuenta sale?",
    monto: "¿Cuánto pagás?",
    nota: "Nota (opcional)",
    pagarGuardar: "Registrar pago",
    pagada: (monto: string, cuenta: string, tarjeta: string) =>
      `Pagaste ${monto} de ${tarjeta} con ${cuenta}.`,
    errorNombre: "Escribí el nombre de la tarjeta (hasta 40 letras).",
    errorDia: "Los días van del 1 al 31.",
    errorRepetida: "Ya tenés una tarjeta con ese nombre.",
    errorPermiso:
      "Solo la dueña o la administradora puede manejar las tarjetas.",
    errorGeneral: "No se pudo guardar. Intentalo de nuevo.",
    errorMonto: "Escribí cuánto pagás.",
    errorExcede: (monto: string) => `Es más de lo que debés (${monto}).`,
    errorCuenta: "Elegí de qué cuenta sale el pago.",
  },
  compra: {
    titulo: "¿Con qué cuenta pagaste esta mercadería?",
    noAnoto: "No anotar el pago",
    ayuda:
      "Elegí la cuenta con la que pagaste lo que costó esta mercadería y Kora se lo resta al saldo. Si no elegís ninguna, el saldo no cambia y lo podés ajustar después.",
    ayudaConTarjeta:
      "Elegí la cuenta con la que pagaste y Kora se lo resta al saldo. Si la pagaste con una tarjeta, no baja ninguna cuenta: sube lo que debés en la tarjeta. Si no elegís ninguna, nada cambia.",
    anotada: (nota: string) => `Compra de ${nota}`,
  },
  libro: {
    aparte: "Fuera de ganancia",
    verBalance: "Ver mi balance",
    clases: {
      prestamo: "Préstamo",
      pago_deuda: "Pago de deuda",
      compra: "Mercadería",
      ajuste: "Ajuste de saldo",
      paquetera: "Pago a paquetera",
      pago_tarjeta: "Pago de tarjeta",
      saldo_inicial: "Saldo inicial",
      deuda: "Deuda anotada",
    },
    prestamo: (acreedor: string) => `Préstamo de ${acreedor}`,
    abono: (acreedor: string) => `Pago a ${acreedor}`,
    ajuste: (lugar: string, nota: string) =>
      nota ? `Ajuste de ${lugar}: ${nota}` : `Ajuste de ${lugar}`,
    paquetera: (codigo: number) => `Envío del pedido #${codigo}`,
    saldoInicial: (cuenta: string) => `Saldo inicial de ${cuenta}`,
    deudaAnotada: (acreedor: string) => `Le debés a ${acreedor}`,
    pagoTarjeta: (tarjeta: string) => `Pago de ${tarjeta}`,
    compra: (nota: string) => (nota ? `Mercadería: ${nota}` : "Mercadería"),
    traslado: (desde: string, hacia: string) => `${desde} → ${hacia}`,
    trasladoDetalle: "Entre cuentas",
    trasladoChip: "Entre cuentas",
    comprado: "Pagado por mercadería",
    sinLugar: "Sin entrada de dinero",
  },
  lugares: { efectivo: "Efectivo", transferencia: "Cuenta digital" },
} as const;
