// Tarea programada de Netlify (reemplaza el cron de vercel.json): una vez al día, 14:00 UTC (8 a. m. en El Salvador).
// Netlify no deja poner cabeceras al disparar una ruta, así que esta función llama a /api/cron/avisos con el secreto.
// Variables en Netlify: CRON_SECRET (la misma de la app). URL la pone Netlify sola con la dirección principal del sitio.
export default async function handler(): Promise<void> {
  const base = process.env.URL;
  const secreto = process.env.CRON_SECRET;
  if (!base || !secreto) {
    console.error("cron-avisos: faltan URL o CRON_SECRET");
    return;
  }
  const respuesta = await fetch(`${base}/api/cron/avisos`, { headers: { authorization: `Bearer ${secreto}` } });
  console.log("cron-avisos:", respuesta.status, await respuesta.text());
}

export const config = { schedule: "0 14 * * *" };
