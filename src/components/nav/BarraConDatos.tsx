import { datosNavegacion } from "@/features/home/navegacion";
import { rolPropio } from "@/domain";
import { urlFoto } from "@/lib/fotos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { BarraKora } from "./BarraKora";
import { DATOS_EJEMPLO } from "./datosBarra";

/** Mientras llegan los datos, la barra se ve sin contador ni nombre propio. */
export function BarraSinDatos() {
  return (
    <BarraKora
      {...DATOS_EJEMPLO}
      usuario={{ nombre: textos.perfil.nombre, detalle: textos.perfil.detalle, logo: null }}
      porAtender={0}
      slug=""
      esDuena={false}
      tieneLocal={false}
    />
  );
}

export async function BarraConDatos() {
  const { supabase, negocio } = await negocioActual();
  const d = await datosNavegacion(supabase, negocio);
  return (
    <BarraKora
      usuario={{
        nombre: negocio.nombre || textos.perfil.nombre,
        detalle: rolPropio(negocio.rol, negocio.trato) ?? textos.perfil.detalle,
        logo: negocio.logo ? urlFoto(negocio.logo) : null,
      }}
      // Todavía no hay meta del mes guardada: va la de ejemplo
      meta={DATOS_EJEMPLO.meta}
      porAtender={d.porAtender}
      slug={negocio.vitrinaActiva ? negocio.slug : ""}
      tieneLocal={negocio.tieneLocal}
      esDuena={negocio.rol === "duena"}
    />
  );
}
