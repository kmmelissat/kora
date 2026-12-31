import { contarGaleria, MAXIMO_GALERIA, registrarEnGaleria } from "@/lib/galeria";
import { createClient } from "@/lib/supabase/client";
import { textos } from "@/lib/textos";

/** Lo que pesa, como mucho, una foto de producto ya comprimida (el bucket rechaza más de 400 KB). */
const PESO_MAXIMO = 150 * 1024;
/**
 * De la mejor calidad a la más ligera: se usa la primera que deje la foto en el peso máximo. Casi todas salen en el primer
 * paso (1080 px, 0.75); una foto muy detallada baja de calidad y, si hace falta, de tamaño. Si ni el último alcanza, se sube igual.
 */
const PASOS = [
  { lado: 1080, calidad: 0.75 },
  { lado: 1080, calidad: 0.65 },
  { lado: 1080, calidad: 0.55 },
  { lado: 900, calidad: 0.55 },
  { lado: 800, calidad: 0.5 },
] as const;

/** Un error con un mensaje que ya se puede mostrar tal cual (la galería llena, por ejemplo). */
export class ErrorDeFoto extends Error {}

// Reduce la foto antes de subir: el celular manda 4-8 MB y la vitrina no los necesita.
// Con `cuadrada`, una foto que no es cuadrada queda entera en un cuadrado con el resto en blanco: las fotos de la tienda son siempre 1:1.
async function comprimir(archivo: File, cuadrada: boolean): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  try {
    let blob: Blob | null = null;
    for (const { lado, calidad } of PASOS) {
      const escala = Math.min(1, lado / Math.max(imagen.width, imagen.height));
      const lienzo = document.createElement("canvas");
      const ancho = Math.round(imagen.width * escala);
      const alto = Math.round(imagen.height * escala);
      const ctx = lienzo.getContext("2d")!;
      if (cuadrada && ancho !== alto) {
        const lado = Math.max(ancho, alto);
        lienzo.width = lienzo.height = lado;
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, lado, lado);
        ctx.drawImage(imagen, Math.round((lado - ancho) / 2), Math.round((lado - alto) / 2), ancho, alto);
      } else {
        lienzo.width = ancho;
        lienzo.height = alto;
        ctx.drawImage(imagen, 0, 0, ancho, alto);
      }
      blob = await new Promise<Blob | null>((resolver) => lienzo.toBlob(resolver, "image/webp", calidad));
      if (!blob) throw new Error("No se pudo comprimir");
      if (blob.size <= PESO_MAXIMO) break;
    }
    return blob!;
  } finally {
    imagen.close();
  }
}

/**
 * Comprime y sube las fotos. Devuelve las rutas dentro del bucket. Las fotos de producto quedan cuadradas (ver `comprimir`);
 * `cuadrada: false` es para lo que no es una foto de producto, como la foto que se le manda al asistente.
 */
export async function subirFotos(archivos: File[], negocioId: string, { cuadrada = true }: { cuadrada?: boolean } = {}): Promise<string[]> {
  const supabase = createClient();
  // Tope de la galería: así el espacio no crece sin fin. Sin la tabla (galeria.sql) no hay tope.
  const guardadas = await contarGaleria(supabase, negocioId);
  if (guardadas !== null && guardadas + archivos.length > MAXIMO_GALERIA) throw new ErrorDeFoto(textos.galeria.errorLlena(MAXIMO_GALERIA));
  const rutas: string[] = [];
  for (const archivo of archivos) {
    const ruta = `${negocioId}/${crypto.randomUUID()}.webp`;
    const { error } = await supabase.storage
      .from("productos")
      .upload(ruta, await comprimir(archivo, cuadrada), { contentType: "image/webp" });
    if (error) throw error;
    rutas.push(ruta);
  }
  // Cada foto que se sube queda en Mi galería para usarla en cualquier otro lado
  await registrarEnGaleria(supabase, negocioId, rutas).catch(() => undefined);
  return rutas;
}

/** Recorta al centro un cuadrado: el logo siempre queda 1:1, sin barras ni estirones. */
async function recortarCuadrado(archivo: File, lado = 512): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const origen = Math.min(imagen.width, imagen.height);
  const sx = Math.round((imagen.width - origen) / 2);
  const sy = Math.round((imagen.height - origen) / 2);
  const lienzo = document.createElement("canvas");
  lienzo.width = lado;
  lienzo.height = lado;
  lienzo.getContext("2d")!.drawImage(imagen, sx, sy, origen, origen, 0, 0, lado, lado);
  imagen.close();
  return new Promise((resolver, rechazar) =>
    lienzo.toBlob((b) => (b ? resolver(b) : rechazar(new Error("No se pudo comprimir"))), "image/webp", 0.82),
  );
}

/** Sube el logo del negocio (más chico que una foto de producto). Devuelve la ruta dentro del bucket. */
export async function subirLogo(archivo: File, negocioId: string): Promise<string> {
  const supabase = createClient();
  const ruta = `${negocioId}/logo-${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from("productos")
    .upload(ruta, await recortarCuadrado(archivo), { contentType: "image/webp" });
  if (error) throw error;
  return ruta;
}

/** Recorta al centro una franja 4:1 (1600×400): el banner de la tienda siempre queda igual de ancho. */
async function recortarBanner(archivo: File, ancho = 1600, alto = 400): Promise<Blob> {
  const imagen = await createImageBitmap(archivo);
  const proporcion = ancho / alto;
  let sw = imagen.width;
  let sh = Math.round(sw / proporcion);
  if (sh > imagen.height) {
    sh = imagen.height;
    sw = Math.round(sh * proporcion);
  }
  const sx = Math.round((imagen.width - sw) / 2);
  const sy = Math.round((imagen.height - sh) / 2);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  lienzo.getContext("2d")!.drawImage(imagen, sx, sy, sw, sh, 0, 0, ancho, alto);
  imagen.close();
  return new Promise((resolver, rechazar) =>
    lienzo.toBlob((b) => (b ? resolver(b) : rechazar(new Error("No se pudo comprimir"))), "image/webp", 0.8),
  );
}

/** Sube el banner de la tienda. Devuelve la ruta dentro del bucket. */
export async function subirBanner(archivo: File, negocioId: string): Promise<string> {
  const supabase = createClient();
  const ruta = `${negocioId}/banner-${crypto.randomUUID()}.webp`;
  const { error } = await supabase.storage
    .from("productos")
    .upload(ruta, await recortarBanner(archivo), { contentType: "image/webp" });
  if (error) throw error;
  return ruta;
}
