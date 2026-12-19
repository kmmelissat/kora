"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { createClient } from "@/lib/supabase/server";
import { textos } from "@/lib/textos";
import { esTokenJoinlist, reclamarJoinlist } from "../repositorio";

const t = textos.joinlist;

export type EstadoReclamar = { error?: string };

/** Ata el lugar de la joinlist a la cuenta con sesión y sigue a crear el negocio. */
export async function reclamarAction(token: string): Promise<EstadoReclamar> {
  if (!esTokenJoinlist(token)) return { error: t.invalida };
  const supabase = await createClient();
  const resultado = await reclamarJoinlist(supabase, token);
  if (resultado === "ok") {
    await rastrearAccion("joinlist_reclamada");
    revalidatePath("/", "layout");
    redirect("/crear-negocio");
  }
  return { error: resultado === "invalida" ? t.invalida : t.errorReclamar };
}
