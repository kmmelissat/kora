import { z } from "zod";
import { telefonoElSalvador } from "@/domain";
import { textos } from "@/lib/textos";

const t = textos.joinlist;

/** El campo escondido que una persona no ve: si llega con algo, lo mandó un robot y no se anota a nadie. */
export const CAMPO_SENUELO = "sitio_web";
export const esRobot = (formData: FormData): boolean => String(formData.get(CAMPO_SENUELO) ?? "").trim() !== "";

const esquema = z.object({
  nombre: z.string().trim().min(1, t.errorDatos).max(80, t.errorDatos),
  correo: z.string().trim().toLowerCase().max(120, t.errorDatos).pipe(z.email(t.errorDatos)),
  // Opcional; si lo escribió, tiene que ser de El Salvador
  whatsapp: z
    .string()
    .trim()
    .refine((v) => v === "" || telefonoElSalvador(v) !== null, t.errorTelefono)
    .transform((v) => (v === "" ? "" : telefonoElSalvador(v)!)),
  negocio: z.string().trim().max(200).default(""),
});

export type DatosJoinlist = z.infer<typeof esquema>;

/** Lo que llega del formulario no se cree: se revisa una sola vez, con el mensaje del primer campo que falla. */
export function leerJoinlist(formData: FormData): { datos: DatosJoinlist } | { error: string } {
  const r = esquema.safeParse({
    nombre: formData.get("nombre") ?? "",
    correo: formData.get("correo") ?? "",
    whatsapp: formData.get("whatsapp") ?? "",
    negocio: formData.get("negocio") ?? "",
  });
  return r.success ? { datos: r.data } : { error: r.error.issues[0]?.message ?? t.errorDatos };
}

/** Lo que escribió la admin para el descuento: tipo, cuánto y meses. Null si no pidió descuento; "invalido" si no tiene sentido. */
export function leerDescuento(formData: FormData): { tipo: "porcentaje" | "monto"; valor: number; meses: number | null } | null | "invalido" {
  const tipo = String(formData.get("tipo") ?? "");
  if (tipo === "") return null;
  if (tipo !== "porcentaje" && tipo !== "monto") return "invalido";
  const valor = Number(String(formData.get("valor") ?? "").replace(",", "."));
  const crudoMeses = String(formData.get("meses") ?? "").trim();
  const meses = crudoMeses === "" ? null : Number(crudoMeses);
  return { tipo, valor, meses };
}
