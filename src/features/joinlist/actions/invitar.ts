"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { leerDescuento } from "../formulario";
import { invitarDeJoinlist, quitarDeJoinlist } from "../repositorio";

const esId = (v: string) => /^[0-9a-f-]{36}$/.test(v);

/** Crea (o renueva) el enlace de una persona de la joinlist, con su descuento. La base rechaza a quien no sea la admin. */
export async function invitarAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  const descuento = leerDescuento(formData);
  if (!esId(id) || descuento === "invalido") return;
  const supabase = await createClient();
  if (await invitarDeJoinlist(supabase, id, descuento)) revalidatePath("/admin");
}

export async function quitarAction(formData: FormData): Promise<void> {
  const id = String(formData.get("id") ?? "");
  if (!esId(id)) return;
  const supabase = await createClient();
  if (await quitarDeJoinlist(supabase, id)) revalidatePath("/admin");
}
