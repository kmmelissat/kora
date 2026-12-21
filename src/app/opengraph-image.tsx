import { COLOR, FUENTE, imagenOg, koriPoseOg, LogoOg, logoBlancoOg, TAMANO_OG } from "@/lib/og";
import { textos } from "@/lib/textos";

export const alt = textos.landing.titulo;
export const size = TAMANO_OG;
export const contentType = "image/jpeg";

// La imagen que se ve al compartir el enlace: la noche violeta de la landing, el titular grande con lo que importa en lima y Kori.
export default async function Imagen() {
  const t = textos.landing.hero;
  const [logo, kori] = await Promise.all([logoBlancoOg(), koriPoseOg("kori-corriendo-chispas.svg")]);
  return imagenOg(
    <div
      style={{
        display: "flex",
        position: "relative",
        width: "100%",
        height: "100%",
        padding: 64,
        fontFamily: FUENTE.texto,
        color: COLOR.blanco,
        backgroundColor: "#1e1458",
        backgroundImage: "radial-gradient(circle at 85% 30%, #5b3df5 0%, rgba(91,61,245,0) 55%), radial-gradient(circle at 0% 100%, rgba(25,181,165,0.45) 0%, rgba(25,181,165,0) 45%)",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", flex: 1 }}>
        <LogoOg logo={logo} escala={1.3} />
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", flexDirection: "column", fontFamily: FUENTE.titulo, fontSize: 72, lineHeight: 1.04, letterSpacing: -2 }}>
            <span>{t.tituloInicio}</span>
            <span style={{ color: COLOR.lima }}>{t.tituloMarca}</span>
          </div>
          <div style={{ fontSize: 32, fontWeight: 500, color: "rgba(255,255,255,0.78)" }}>{t.etiqueta}</div>
        </div>
        <div style={{ display: "flex", alignSelf: "flex-start", background: COLOR.lima, color: COLOR.tinta, borderRadius: 999, padding: "12px 32px", fontSize: 28, fontWeight: 700 }}>{t.nota}</div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 380 }}>
        <img src={kori} width={400} height={400} alt="" style={{ transform: "rotate(-4deg)" }} />
      </div>
    </div>,
  );
}
