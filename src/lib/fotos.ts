// Las fotos se guardan como ruta dentro del bucket ("<negocio_id>/<archivo>.webp").
// Las rutas que empiezan con "/" son archivos de /public (las fotos de ejemplo de la landing); las de Storage nunca empiezan así.
export const urlFoto = (ruta: string): string =>
  ruta.startsWith("/") ? ruta : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/productos/${ruta}`;

/** Una ruta válida de foto de este negocio; evita que alguien guarde rutas de otro lado. */
export const esRutaFoto = (ruta: unknown, negocioId: string): ruta is string =>
  typeof ruta === "string" &&
  ruta.startsWith(`${negocioId}/`) &&
  /^[0-9a-f-]{36}\/[\w-]+\.(webp|jpe?g|png)$/.test(ruta);

const EXTENSION_DE_FOTO = /\.(jpe?g|png|webp|gif|avif|heic|heif)$/i;

/**
 * Si un archivo soltado o elegido es una foto. El tipo no siempre llega (un .heic del iPhone o un .webp pueden venir con el
 * tipo vacío según el navegador y el sistema), así que si falta se mira la extensión.
 */
export const esArchivoDeFoto = (archivo: { type: string; name: string }): boolean =>
  archivo.type ? archivo.type.startsWith("image/") : EXTENSION_DE_FOTO.test(archivo.name);

/**
 * La dirección de la imagen cuando lo que se soltó no es un archivo sino una imagen de una página web o de otra pestaña:
 * el navegador manda un enlace (`text/uri-list`) o el HTML de la imagen (`text/html`), no el archivo.
 */
export function urlDeImagenSoltada({ uri, html }: { uri: string; html: string }): string | null {
  const enlace = uri
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l && !l.startsWith("#"));
  if (enlace) return enlace;
  return /<img[^>]+src=["']([^"']+)["']/i.exec(html)?.[1] ?? null;
}

/** Baja la imagen de una dirección y la vuelve un archivo; null si la página no deja bajarla o no es una imagen. */
async function archivoDeUrl(url: string): Promise<File | null> {
  try {
    const r = await fetch(url);
    if (!r.ok) return null;
    const blob = await r.blob();
    if (!blob.type.startsWith("image/")) return null;
    const ultimo = decodeURIComponent(new URL(url, location.href).pathname.split("/").pop() || "foto");
    const nombre = /\.[a-z0-9]{2,5}$/i.test(ultimo) ? ultimo : `${ultimo}.${blob.type.split("/")[1] ?? "jpg"}`;
    return new File([blob], nombre, { type: blob.type });
  } catch {
    return null;
  }
}

/**
 * Lo que se soltó en una zona de fotos, como archivos. Si no hay archivos pero sí una imagen de una página web, la baja;
 * `noSePudo` avisa cuando había una imagen pero la página no deja bajarla. Los datos del arrastre se leen antes de esperar
 * nada: después de un `await` el navegador ya los vació.
 */
export function archivosSoltados(dt: DataTransfer): Promise<{ archivos: File[]; noSePudo: boolean }> {
  const archivos = [...dt.files];
  if (archivos.length) return Promise.resolve({ archivos, noSePudo: false });
  const url = urlDeImagenSoltada({ uri: dt.getData("text/uri-list"), html: dt.getData("text/html") });
  if (!url) return Promise.resolve({ archivos: [], noSePudo: false });
  return archivoDeUrl(url).then((f) => (f ? { archivos: [f], noSePudo: false } : { archivos: [], noSePudo: true }));
}
