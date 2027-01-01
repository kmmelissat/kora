/** Textos de las categorías del negocio: la pantalla «Categorías» y lo que la rodea. */
export const categorias = {
  titulo: "Categorías",
  entrada: "Categorías",
  ayuda: "Son las que ves en tu inventario, en Vender y en tu tienda. Tú las armas y las ordenas como quieras.",
  volver: "Volver a productos",
  // Lista
  tusCategorias: "Tus categorías",
  nueva: "Nueva categoría",
  nombre: "Nombre",
  nombrePlaceholder: "Cases, Vestidos, Postres…",
  productos: (n: number) => (n === 1 ? "1 producto" : `${n} productos`),
  sinProductos: "Sin productos",
  subir: (nombre: string) => `Subir «${nombre}»`,
  bajar: (nombre: string) => `Bajar «${nombre}»`,
  editar: (nombre: string) => `Editar «${nombre}»`,
  borrar: (nombre: string) => `Borrar «${nombre}»`,
  // Editar
  editarTitulo: "Editar categoría",
  guardar: "Guardar",
  crear: "Crear",
  crearTitulo: "Nueva categoría",
  // Borrar y juntar
  borrarTitulo: (nombre: string) => `¿Borrar «${nombre}»?`,
  borrarSinProductos: "No tiene productos, no pasa nada con ellos.",
  borrarConProductos: (n: number) => `Tiene ${n === 1 ? "1 producto" : `${n} productos`}. ¿Qué hacemos con ${n === 1 ? "él" : "ellos"}?`,
  borrarAccion: "Borrar categoría",
  juntarCon: (nombre: string) => `Pasarlos a «${nombre}»`,
  dejarSinCategoria: "Dejarlos sin categoría",
  // Primera vez
  vacioTitulo: "Arma tus categorías",
  vacioTexto: "Elige qué vendes y Kora te propone unas para empezar. Las puedes cambiar cuando quieras.",
  queVendes: "¿Qué vendes?",
  paraEmpezar: "Para empezar",
  paraEmpezarAyuda: "Quita las que no uses.",
  crearElegidas: (n: number) => (n === 1 ? "Crear 1 categoría" : `Crear ${n} categorías`),
  empezarVacio: "Prefiero crearlas yo",
  // Avisos
  avisoCreada: (nombre: string) => `Listo: «${nombre}» ya está en tus categorías.`,
  avisoGuardada: "Cambios guardados.",
  avisoBorrada: "Categoría borrada.",
  // Errores
  errorVacia: "Escribe un nombre.",
  errorRepetida: "Ya tienes una categoría con ese nombre. Si son la misma, junta una con la otra.",
  errorPermiso: "Solo quien administra el negocio puede cambiar las categorías.",
  errorGeneral: "No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.",
  // Importar
  importar: {
    titulo: "Categorías del archivo",
    ayuda: "Kora las junta con las que ya tienes cuando se parecen.",
    existe: "Ya existe",
    seCrea: "Se crea",
    sePasaA: (nombre: string) => `Se junta con «${nombre}»`,
    crearNuevas: "Crear las categorías nuevas",
    crearNuevasAyuda: "Si lo apagas, los productos de categorías nuevas se importan sin categoría.",
  },
} as const;
