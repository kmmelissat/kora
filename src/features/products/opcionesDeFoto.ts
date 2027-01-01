// Las versiones que la IA propone al leer una foto, ya depuradas: lo que no se puede ver en una foto no se acepta si no está escrito.

export type OpcionPropuesta = { nombre: string; valores: string[]; seLee: boolean };
export type OpcionCierta = {
  nombre: string;
  valores: string[];
  /** Lo supuso la IA (no está escrito en la foto): se avisa para que la persona lo revise */
  sugerida: boolean;
};

/** Una talla o un tamaño no se adivinan: solo valen si están escritos en la foto o en la línea. */
const NO_SE_ADIVINA = /^(talla|tama[ñn]o|medida|n[úu]mero)$/i;
/** El modelo de un aparato sí se puede proponer (por sus cámaras y su forma), pero hay que decir que es una suposición. */
const ES_MODELO = /^modelo$/i;
/** «iPhone con triple cámara»: describe el aparato, no es un nombre de modelo. */
const DESCRIBE_EL_APARATO = /(simple|sencilla|[uú]nica|doble|triple|dos|tres)\s+c[aá]maras?|c[aá]maras?\s+(simple|sencilla|[uú]nica|doble|triple)/i;
/** Con la lista de modelos de la tienda pueden ser varios; más de esto ya no cabe en una tabla. */
const MAXIMO_VALORES = 12;

/**
 * Deja las opciones que se pueden sostener: con dos valores o más, sin descripciones del aparato, y sin tallas
 * ni tamaños que no se lean. El modelo se queda aunque no se lea, marcado como sugerido, salvo que todos los valores
 * estén escritos en el contexto de la tienda (la lista de modelos que la persona vende): ahí no es una suposición.
 */
export function opcionesCiertas(opciones: readonly OpcionPropuesta[], contexto = "", maximo = 3): OpcionCierta[] {
  const enElContexto = (valores: string[]) => Boolean(contexto.trim()) && valores.every((v) => contexto.toLowerCase().includes(v.toLowerCase()));
  return opciones
    .map((o) => ({ ...o, valores: o.valores.map((v) => v.trim()).filter((v) => v && !DESCRIBE_EL_APARATO.test(v)).slice(0, MAXIMO_VALORES) }))
    .filter((o) => o.valores.length > 1 && (o.seLee || !NO_SE_ADIVINA.test(o.nombre.trim())))
    .slice(0, maximo)
    .map((o) => ({ nombre: o.nombre, valores: o.valores, sugerida: !o.seLee && ES_MODELO.test(o.nombre.trim()) && !enElContexto(o.valores) }));
}
