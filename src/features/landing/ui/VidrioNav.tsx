"use client";

import { useSyncExternalStore } from "react";
import { GlassSurface } from "./GlassSurface";

const sinSuscripcion = () => () => {};
// La refracción real (filtros SVG en el fondo) solo funciona en Chromium; en Safari y Firefox queda el vidrio esmerilado, que es liviano
const esChromium = () => /Chrome|Chromium|Edg\//.test(navigator.userAgent);

/** `ligero`: sin refracción (solo esmerilado), para muchas superficies a la vez o que se mueven. El vidrio de la barra de arriba (Secciones.tsx, `Cabecera`): una capa detrás del contenido que dobla lo que pasa por debajo. Ocupa toda la barra y toma su radio. */
export function VidrioNav({ radio = 26, ligero = false }: { radio?: number; ligero?: boolean }) {
  const refraccion = useSyncExternalStore(sinSuscripcion, esChromium, () => false);
  return (
    <GlassSurface
      width="100%"
      height="100%"
      borderRadius={radio}
      borderWidth={0.12}
      blur={10}
      distortionScale={-110}
      displace={0.6}
      backgroundOpacity={0.1}
      saturation={1.6}
      refraction={refraccion && !ligero}
      className="esc-nav-vidrio"
    />
  );
}
