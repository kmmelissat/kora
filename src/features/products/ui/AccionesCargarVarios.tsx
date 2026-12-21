import { EnlaceKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";

const t = textos.productos.form.varios;

/** Para quien tiene muchos productos: en vez de cargarlos de uno en uno, varias fotos a la vez o un Excel o CSV. Va arriba del formulario de nuevo producto. */
export function AccionesCargarVarios({ className = "" }: { className?: string }) {
  return (
    <div className={`flex flex-wrap gap-2 ${className}`} role="group" aria-label={t.titulo}>
      <EnlaceKora href="/productos/lote">
        <Icon nombre="camara" className="size-4" />
        {t.fotos}
      </EnlaceKora>
      <EnlaceKora href="/productos/importar">
        <Icon nombre="hoja" className="size-4" />
        {t.importar}
      </EnlaceKora>
    </div>
  );
}
