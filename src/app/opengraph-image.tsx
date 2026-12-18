import { COLOR, FUENTE, imagenOg, isoOg, LogoOg, logoOg, TAMANO_OG } from "@/lib/og";
import { textos } from "@/lib/textos";

export const alt = textos.landing.titulo;
export const size = TAMANO_OG;
export const contentType = "image/jpeg";

// La imagen que se ve al compartir el enlace: fondo lima, el logo, el título de la landing y Kori.
export default async function Imagen() {
  const t = textos.landing.hero;
  const [logo, kori] = await Promise.all([logoOg(), isoOg()]);
  return imagenOg(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        padding: 72,
        fontFamily: FUENTE.texto,
        color: COLOR.tinta,
        backgroundImage: `linear-gradient(135deg, ${COLOR.lima} 0%, ${COLOR.limaClara} 70%, ${COLOR.limaSuave} 100%)`,
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <LogoOg logo={logo} escala={1.3} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: FUENTE.titulo, fontSize: 88, lineHeight: 1.02, letterSpacing: -2 }}>
            <span>{t.tituloInicio}</span>
            <span>{t.tituloMarca}</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 500, color: COLOR.tintaSuave }}>{t.etiqueta}</div>
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", background: COLOR.tinta, color: COLOR.lima, borderRadius: 999, padding: "12px 32px", fontSize: 28, fontWeight: 700 }}>{t.nota}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 360 }}>
        <img src={kori} width={340} height={340} alt="" style={{ transform: "rotate(8deg)" }} />
      </div>
    </div>,
  );
}
