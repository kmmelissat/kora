// Reglas propias de Kora. Cada mensaje dice cómo se arregla, para que quien lo lea (persona o agente) no tenga que adivinar.
// Si una corrección se repite en una revisión, se vuelve una regla acá.

/** Formas que solo existen en tú, con su forma en vos. Los imperativos ("elige") no están: chocan con la tercera persona. */
const TUTEO = {
  tienes: "tenés",
  puedes: "podés",
  quieres: "querés",
  necesitas: "necesitás",
  sabes: "sabés",
  debes: "debés",
  eres: "sos",
  vienes: "venés",
  haces: "hacés",
  dices: "decís",
  pones: "ponés",
  prefieres: "preferís",
  recuerdas: "recordás",
  encuentras: "encontrás",
  tú: "vos",
  contigo: "con vos",
};
const LETRA = "[\\p{L}\\p{N}_]";
const TUTEO_RE = new RegExp(`(?<!${LETRA})(${Object.keys(TUTEO).join("|")})(?!${LETRA})`, "giu");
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
    docs: { description: "Kora habla de vos (español salvadoreño), nunca de tú." },
    messages: {
      tuteo: 'Kora habla de vos: "{{tu}}" → "{{vos}}". Si es una palabra que escribe la clienta (una búsqueda), desactivá la regla en esa línea y decí por qué.',
    },
    schema: [],
  },
  create(context) {
    return textos(context, (node, texto) => {
      for (const m of texto.matchAll(TUTEO_RE)) {
        const tu = m[1];
        const vos = TUTEO[tu.toLowerCase()];
        context.report({ node, messageId: "tuteo", data: { tu, vos: tu[0] === tu[0].toUpperCase() ? vos[0].toUpperCase() + vos.slice(1) : vos } });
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
