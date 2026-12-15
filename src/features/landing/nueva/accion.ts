"use server";

import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import { huellaDelDispositivo } from "@/features/catalog/dispositivo";
import { esRobot } from "@/features/catalog/formularios";
import { createServiceClient } from "@/lib/supabase/servicio";
import { landingNueva } from "@/lib/textos/landingNueva";

const t = landingNueva.lista;
const correoValido = z.string().trim().toLowerCase().max(120).pipe(z.email());

export type EstadoLista = { error?: string; listo?: boolean; correo?: string };

/** Anota un correo en la lista de espera. La tabla `lista_espera` se crea a mano en Supabase. */
export async function unirmeALaLista(_anterior: EstadoLista, formData: FormData): Promise<EstadoLista> {
  const escrito = String(formData.get("correo") ?? "");
  if (esRobot(formData)) return { error: t.error, correo: escrito };
  const correo = correoValido.safeParse(escrito);
  if (!correo.success) return { error: t.errorCorreo, correo: escrito };

  try {
    // Sin tipos generados todavía para estas tablas en el cliente
    const db = createServiceClient() as unknown as SupabaseClient;
    const huella = await huellaDelDispositivo();
    const haceUnaHora = new Date(Date.now() - 3_600_000).toISOString();
    const { count } = await db.from("intento_publico").select("id", { count: "exact", head: true }).eq("huella", huella).gt("creado_en", haceUnaHora);
    if ((count ?? 0) >= 10) return { error: t.errorIntentos, correo: escrito };
    await db.from("intento_publico").insert({ huella });

    const { error } = await db.from("lista_espera").insert({ correo: correo.data });
    // 23505: ya estaba anotado; para la persona es lo mismo que anotarse
    if (error && error.code !== "23505") {
      console.error("lista_espera", error.code, error.message);
      return { error: t.error, correo: escrito };
    }
    return { listo: true };
  } catch (e) {
    console.error("lista_espera", e);
    return { error: t.error, correo: escrito };
  }
}
