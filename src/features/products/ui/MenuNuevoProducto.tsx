import Link from "next/link";
import { estiloBotonKora } from "@/components/ui/BotonesKora";
import { estiloBoton, type VarianteBoton } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";

const t = textos.productos.form.entrada;

/**
 * El botón «Nuevo producto» de la lista: va directo al formulario, que es uno solo. Ahí mismo se elige «Lo compré» o «Lo
 * preparo yo»; cargar muchos de una vez (varias fotos, Excel) es un enlace aparte dentro del formulario. Mide lo mismo que
 * los demás botones de la barra.
 */
export function MenuNuevoProducto({
  variante = "primario",
  className = "",
  conBoton,
}: {
  variante?: "primario" | "secundario";
  className?: string;
  /** Pinta el botón con los estilos de `Button` (lo que usan los botones del lado) en vez de los de `BotonKora` */
  conBoton?: VarianteBoton;
}) {
  return (
    <Link href="/productos/nuevo" className={`${conBoton ? estiloBoton(conBoton) : estiloBotonKora(variante)} ${className}`}>
      <Icon nombre="mas" className={conBoton ? "size-5 shrink-0" : "size-4"} />
      {t.boton}
    </Link>
  );
}
