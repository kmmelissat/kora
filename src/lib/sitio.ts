/**
 * La dirección pública del sitio, para los enlaces canónicos, el mapa del sitio y las imágenes al compartir.
 * Es https://heykoraai.com. Para probar en otra dirección (una vista previa de Netlify, por ejemplo), se cambia con NEXT_PUBLIC_SITE_URL, sin tocar el código.
 */
export const urlSitio: string = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://heykoraai.com").replace(/\/$/, "");
