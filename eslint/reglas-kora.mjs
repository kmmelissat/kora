// Reglas propias de Kora. Cada mensaje dice cómo se arregla, para que quien lo lea (persona o agente) no tenga que adivinar.
// Si una corrección se repite en una revisión, se vuelve una regla acá.

/** Formas de vos (voseo) que Kora no usa, con su forma en tú. Se revisan en texto visible: imperativos, presente y "vos". */
const VOSEO = {
  "abrila": "ábrela",
  "abrilo": "ábrelo",
  "abrí": "abre",
  "absorbás": "absorbas",
  "absorbés": "absorbes",
  "aceptás": "aceptas",
  "aclarás": "aclaras",
  "activalo": "actívalo",
  "activás": "activas",
  "actualizalo": "actualízalo",
  "agregala": "agrégala",
  "agregalo": "agrégalo",
  "agregalos": "agrégalos",
  "agregame": "agrégame",
  "agregá": "agrega",
  "ahorrás": "ahorras",
  "ajustá": "ajusta",
  "ajustás": "ajustas",
  "andá": "ve",
  "andás": "andas",
  "anotala": "anótala",
  "anotalo": "anótalo",
  "anotalos": "anótalos",
  "anotá": "anota",
  "anotás": "anotas",
  "apagalo": "apágalo",
  "apagás": "apagas",
  "aparecé": "aparece",
  "aparecés": "apareces",
  "apartalo": "apártalo",
  "apartá": "aparta",
  "apartámela": "apártamela",
  "apartás": "apartas",
  "apartés": "apartes",
  "apretá": "apreta",
  "apuntá": "apunta",
  "armá": "arma",
  "armás": "armas",
  "arrancás": "arrancas",
  "arrastrala": "arrástrala",
  "arrastralas": "arrástralas",
  "arrastrá": "arrastra",
  "avisale": "avísale",
  "avisame": "avísame",
  "avisá": "avisa",
  "ayudás": "ayudas",
  "bajá": "baja",
  "borralo": "bórralo",
  "borrá": "borra",
  "borrás": "borras",
  "buscá": "busca",
  "buscás": "buscas",
  "calculás": "calculas",
  "cambialo": "cámbialo",
  "cambiá": "cambia",
  "cambiás": "cambias",
  "cancelala": "cancélala",
  "cancelás": "cancelas",
  "cargá": "carga",
  "cargás": "cargas",
  "cerrala": "cérrala",
  "cerrá": "cierra",
  "cerrés": "cierres",
  "cobrale": "cóbrale",
  "cobrá": "cobra",
  "cobrás": "cobras",
  "cobrés": "cobres",
  "compartila": "compártela",
  "compartí": "comparte",
  "compartís": "compartes",
  "completalo": "complétalo",
  "completalos": "complétalos",
  "completá": "completa",
  "comprale": "cómprale",
  "compralo": "cómpralo",
  "comprá": "compra",
  "comprás": "compras",
  "confirmá": "confirma",
  "confirmás": "confirmas",
  "contale": "cuéntale",
  "contalo": "cuéntalo",
  "contame": "cuéntame",
  "contestá": "contesta",
  "contestás": "contestas",
  "contá": "cuenta",
  "contás": "cuentas",
  "coordiná": "coordina",
  "coordinás": "coordinas",
  "copialo": "cópialo",
  "copiá": "copia",
  "copiás": "copias",
  "corregí": "corrige",
  "corregís": "corriges",
  "corré": "corre",
  "costás": "cuestas",
  "creá": "crea",
  "creás": "creas",
  "debés": "debes",
  "decidís": "decides",
  "decile": "dile",
  "decilo": "dilo",
  "decime": "dime",
  "decí": "di",
  "decís": "dices",
  "definís": "defines",
  "dejala": "déjala",
  "dejalo": "déjalo",
  "dejá": "deja",
  "dejás": "dejas",
  "dejés": "dejes",
  "desactivá": "desactiva",
  "descargá": "descarga",
  "descargás": "descargas",
  "describí": "describe",
  "deshacés": "deshaces",
  "deslizá": "desliza",
  "destacás": "destacas",
  "devolvé": "devuelve",
  "devolvés": "devuelves",
  "disfrutalo": "disfrútalo",
  "dormís": "duermes",
  "dudás": "dudas",
  "editala": "edítala",
  "ejecutás": "ejecutas",
  "elegila": "elígela",
  "elegí": "elige",
  "elegís": "eliges",
  "empacás": "empacas",
  "empezá": "empieza",
  "empezás": "empiezas",
  "encontrás": "encuentras",
  "entendés": "entiendes",
  "entregás": "entregas",
  "entrá": "entra",
  "entrás": "entras",
  "enviá": "envía",
  "escaneá": "escanea",
  "escribile": "escríbele",
  "escribilo": "escríbelo",
  "escribime": "escríbeme",
  "escribí": "escribe",
  "escribís": "escribes",
  "esperá": "espera",
  "evitá": "evita",
  "explicá": "explica",
  "explicás": "explicas",
  "explorá": "explora",
  "exportalo": "expórtalo",
  "filtrá": "filtra",
  "filtrás": "filtras",
  "ganás": "ganas",
  "gastás": "gastas",
  "guardalo": "guárdalo",
  "guardalos": "guárdalos",
  "guardá": "guarda",
  "guardás": "guardas",
  "hablás": "hablas",
  "haceme": "hazme",
  "hacé": "haz",
  "hacés": "haces",
  "ignorá": "ignora",
  "importalas": "impórtalas",
  "importá": "importa",
  "importás": "importas",
  "intentalo": "inténtalo",
  "intentá": "intenta",
  "interpretá": "interpreta",
  "interpretás": "interpretas",
  "invitá": "invita",
  "invitás": "invitas",
  "leés": "lees",
  "liberás": "liberas",
  "llamalo": "llámalo",
  "llamás": "llamas",
  "llevá": "lleva",
  "llevás": "llevas",
  "mandale": "mándale",
  "mandalo": "mándalo",
  "mandá": "manda",
  "mandás": "mandas",
  "mandáselo": "mándaselo",
  "manejá": "maneja",
  "manejás": "manejas",
  "marcalo": "márcalo",
  "marcalos": "márcalos",
  "marcá": "marca",
  "marcás": "marcas",
  "mirá": "mira",
  "mirás": "miras",
  "mostrá": "muestra",
  "mostrás": "muestras",
  "necesitás": "necesitas",
  "ocultala": "ocúltala",
  "ofrecés": "ofreces",
  "olvidalo": "olvídalo",
  "pagala": "págala",
  "pagués": "pagues",
  "pagá": "paga",
  "pagás": "pagas",
  "pasá": "pasa",
  "pasás": "pasas",
  "pedile": "pídele",
  "pedilo": "pídelo",
  "pedime": "pídeme",
  "pedí": "pide",
  "pedís": "pides",
  "pegala": "pégala",
  "pegalo": "pégalo",
  "pegá": "pega",
  "pegás": "pegas",
  "pensalo": "piénsalo",
  "pensá": "piensa",
  "pensás": "piensas",
  "perdés": "pierdes",
  "podés": "puedes",
  "ponele": "ponle",
  "ponelo": "ponlo",
  "poné": "pon",
  "ponés": "pones",
  "preferís": "prefieres",
  "preguntale": "pregúntale",
  "preguntame": "pregúntame",
  "preguntá": "pregunta",
  "prendé": "prende",
  "prendés": "prendes",
  "probá": "prueba",
  "producís": "produces",
  "publicá": "publica",
  "publiqués": "publiques",
  "querés": "quieres",
  "quitala": "quítala",
  "quitá": "quita",
  "quitás": "quitas",
  "rebajás": "rebajas",
  "recargá": "recarga",
  "recibís": "recibes",
  "recogés": "recoges",
  "recordás": "recuerdas",
  "registralo": "regístralo",
  "registrá": "registra",
  "registrás": "registras",
  "repetí": "repite",
  "reservá": "reserva",
  "respondé": "responde",
  "restá": "resta",
  "resumime": "resúmeme",
  "retirés": "retires",
  "revendés": "revendes",
  "revisalo": "revísalo",
  "revisalos": "revísalos",
  "revisá": "revisa",
  "revisás": "revisas",
  "sabé": "sabe",
  "sabés": "sabes",
  "sacalo": "sácalo",
  "sacá": "saca",
  "salí": "sal",
  "seguí": "sigue",
  "seguís": "sigues",
  "seleccioná": "selecciona",
  "sentís": "sientes",
  "soltá": "solta",
  "sos": "eres",
  "subile": "súbele",
  "subí": "sube",
  "subís": "subes",
  "sugerí": "sugiere",
  "sumalas": "súmalas",
  "sumá": "suma",
  "sumás": "sumas",
  "tardás": "tardas",
  "tené": "ten",
  "tenés": "tienes",
  "tocá": "toca",
  "tocás": "tocas",
  "tomale": "tómale",
  "traelos": "tráelos",
  "traé": "trae",
  "usala": "úsala",
  "usá": "usa",
  "usás": "usas",
  "vendás": "vendas",
  "vendé": "vende",
  "vendés": "vendes",
  "venés": "vienes",
  "vení": "ven",
  "venís": "vienes",
  "verificá": "verifica",
  "volvé": "vuelve",
  "volvés": "vuelves",
  "vos": "tú"
};
const LETRA = "[\\p{L}\\p{N}_]";
const VOSEO_RE = new RegExp(`(?<!${LETRA})(${Object.keys(VOSEO).join("|")})(?!${LETRA})`, "giu");
const PLATA_RE = new RegExp(`(?<!${LETRA})plata(?!${LETRA})`, "iu");

/** Recorre cada texto literal del archivo: comillas, plantillas y texto de JSX. */
function textos(context, revisar) {
  return {
    Literal(node) {
      if (typeof node.value === "string") revisar(node, node.value);
    },
    TemplateElement(node) {
      revisar(node, node.value.cooked ?? node.value.raw);
    },
    JSXText(node) {
      revisar(node, node.value);
    },
  };
}

const voseo = {
  meta: {
    type: "problem",
    docs: { description: "Kora habla de tú (español neutro), nunca de vos." },
    messages: {
      voseo: 'Kora habla de tú, no de vos: "{{vos}}" → "{{tu}}". Si es una palabra que escribe la clienta (una búsqueda), desactiva la regla en esa línea y di por qué.',
    },
    schema: [],
  },
  create(context) {
    return textos(context, (node, texto) => {
      for (const m of texto.matchAll(VOSEO_RE)) {
        const vos = m[1];
        const tu = VOSEO[vos.toLowerCase()];
        context.report({ node, messageId: "voseo", data: { vos, tu: vos[0] === vos[0].toUpperCase() ? tu[0].toUpperCase() + tu.slice(1) : tu } });
      }
    });
  },
};

const dinero = {
  meta: {
    type: "problem",
    docs: { description: 'En El Salvador se dice "dinero".' },
    messages: {
      plata: 'Decimos "dinero", no "plata". Si es el metal (aretes de plata), desactivá la regla en esa línea y decí por qué.',
    },
    schema: [],
  },
  create(context) {
    return textos(context, (node, texto) => {
      if (PLATA_RE.test(texto)) context.report({ node, messageId: "plata" });
    });
  },
};

const montosEnDominio = {
  meta: {
    type: "problem",
    docs: { description: "Las pantallas no calculan ni formatean dinero: eso vive en src/domain y en lib/formato.ts." },
    messages: {
      redondeo:
        "Las pantallas no calculan: los montos y porcentajes van en src/domain, con su prueba (el descuento ya está en domain/precio.ts: porcentajeDescuento). Si no es dinero, movelo a una función con nombre fuera de ui/.",
      toFixed:
        "Para mostrar un monto usá formatearDolares() de lib/formato.ts; para estrellas, formatearPromedio(). toFixed en una pantalla esconde cálculos de dinero.",
      signo:
        'No armes "$" a mano: usá formatearDolares() (centavos) o formatearDolaresEnteros() (gráficos) de lib/formato.ts.',
    },
    schema: [],
  },
  create(context) {
    return {
      CallExpression(node) {
        const c = node.callee;
        if (c.type !== "MemberExpression" || c.computed) return;
        if (c.object.type === "Identifier" && c.object.name === "Math" && c.property.name === "round") context.report({ node, messageId: "redondeo" });
        if (c.property.name === "toFixed") context.report({ node, messageId: "toFixed" });
      },
      TemplateLiteral(node) {
        if (node.expressions.length > 0 && node.quasis.some((q, i) => i < node.expressions.length && q.value.raw.endsWith("$")))
          context.report({ node, messageId: "signo" });
      },
    };
  },
};

const rutaTipada = {
  meta: {
    type: "problem",
    docs: { description: "Ninguna ruta se fuerza con `as Route`." },
    messages: {
      asRoute: "`as Route` acepta cualquier texto y apaga typedRoutes. Usá ruta() o conBusqueda() de lib/ruta.ts.",
    },
    schema: [],
  },
  create(context) {
    return {
      TSAsExpression(node) {
        const t = node.typeAnnotation;
        if (t.type === "TSTypeReference" && t.typeName.type === "Identifier" && t.typeName.name === "Route") context.report({ node, messageId: "asRoute" });
      },
    };
  },
};

const HEX_EN_CLASE = /\b[a-z-]+-\[#[0-9a-fA-F]{3,8}\]/g;
const coloresDeMarca = {
  meta: {
    type: "problem",
    docs: { description: "Los colores salen de los tokens de la marca, no de hex sueltos en las clases." },
    messages: {
      hex: "Color suelto en una clase ({{clase}}). Usá un token de la marca de src/app/globals.css (teal, lima, tinta…); si falta, agregalo ahí con nombre.",
    },
    schema: [],
  },
  create(context) {
    return textos(context, (node, texto) => {
      for (const m of texto.matchAll(HEX_EN_CLASE)) context.report({ node, messageId: "hex", data: { clase: m[0] } });
    });
  },
};

const TEMPORAL_BIEN = /TEMPORAL \(\d{4}-\d{2}(-\d{2})?, hasta [^)]+\)/;
const temporalConFecha = {
  meta: {
    type: "suggestion",
    docs: { description: "Un parche dice desde cuándo está y qué tiene que pasar para quitarlo." },
    messages: {
      sinFecha: 'Un parche dice cuándo se puso y cuándo se quita: "TEMPORAL (2026-12, hasta que …): …". Si ya se puede quitar, quitalo.',
    },
    schema: [],
  },
  create(context) {
    return {
      Program() {
        for (const c of context.sourceCode.getAllComments()) {
          if (/\b(TEMPORAL|TODO|FIXME|HACK)\b/.test(c.value) && !TEMPORAL_BIEN.test(c.value)) context.report({ loc: c.loc, messageId: "sinFecha" });
        }
      },
    };
  },
};

const kora = {
  meta: { name: "kora" },
  rules: {
    voseo,
    dinero,
    "montos-en-dominio": montosEnDominio,
    "ruta-tipada": rutaTipada,
    "colores-de-marca": coloresDeMarca,
    "temporal-con-fecha": temporalConFecha,
  },
};

export default kora;
