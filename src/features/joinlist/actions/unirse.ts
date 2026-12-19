"use server";

import { huellaDelDispositivo } from "@/features/catalog/dispositivo";
import { rastrearAccion } from "@/lib/analiticaServidor";
import { createServiceClient } from "@/lib/supabase/servicio";
import { textos } from "@/lib/textos";
import { esRobot, leerJoinlist } from "../formulario";
import { unirseAJoinlist } from "../repositorio";

const t = textos.joinlist;

export type EstadoUnirse = { error?: string; listo?: boolean };

/** Apunta a alguien en la joinlist desde la landing. Con servicio: el límite de intentos usa la huella del servidor. */
export async function unirseAction(_anterior: EstadoUnirse, formData: FormData): Promise<EstadoUnirse> {
  // Un robot ve que "salió bien" y no se entera de que no pasó nada
  if (esRobot(formData)) return { listo: true };
  const r = leerJoinlist(formData);
  if ("error" in r) return { error: r.error };

  const resultado = await unirseAJoinlist(createServiceClient(), { ...r.datos, huella: await huellaDelDispositivo() });
  if (resultado === "ok") {
    await rastrearAccion("joinlist_anotada");
    return { listo: true };
  }
  return { error: resultado === "datos_invalidos" ? t.errorDatos : resultado === "demasiados_intentos" ? t.errorIntentos : t.errorGeneral };
}
