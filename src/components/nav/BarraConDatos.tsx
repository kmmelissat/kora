import { cache } from "react";
import { datosNavegacion } from "@/features/home/navegacion";
import { rolPropio } from "@/domain";
import { urlFoto } from "@/lib/fotos";
import { negocioActual } from "@/lib/negocio";
import { textos } from "@/lib/textos";
import { BarraArriba } from "./BarraArriba";
import { BarraKora } from "./BarraKora";
import { DATOS_EJEMPLO } from "./datosBarra";

const EJEMPLO = {
  ...DATOS_EJEMPLO,
  usuario: { nombre: textos.perfil.nombre, detalle: textos.perfil.detalle, logo: null },
  porAtender: 0,
  slug: "",
  esDuena: false,
  tieneLocal: false,
  puedeGestionar: false,
};

// Las dos barras piden lo mismo: se consulta una vez por visita
const datos = cache(async () => {
  const { supabase, negocio } = await negocioActual();
  const d = await datosNavegacion(supabase, negocio);
  return {
    usuario: {
      nombre: negocio.nombre || textos.perfil.nombre,
      detalle: rolPropio(negocio.rol, negocio.trato) ?? textos.perfil.detalle,
      logo: negocio.logo ? urlFoto(negocio.logo) : null,
    },
    // Todavía no hay meta del mes guardada: va la de ejemplo
    meta: DATOS_EJEMPLO.meta,
    porAtender: d.porAtender,
    slug: negocio.vitrinaActiva ? negocio.slug : "",
    tieneLocal: negocio.tieneLocal,
    esDuena: negocio.rol === "duena",
    puedeGestionar: negocio.puedeGestionar,
  };
});

/** Mientras llegan los datos, las barras se ven sin contador ni nombre propio. */
export function BarraSinDatos() {
  return <BarraKora {...EJEMPLO} />;
}

export function ArribaSinDatos() {
  return <BarraArriba {...EJEMPLO} />;
}

export async function BarraConDatos() {
  return <BarraKora {...await datos()} />;
}

export async function ArribaConDatos() {
  return <BarraArriba {...await datos()} />;
}
