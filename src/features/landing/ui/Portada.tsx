import { textos } from "@/lib/textos";
import { Animaciones } from "./Animaciones";
import { Cierre } from "./Cierre";
import { Como } from "./Como";
import { Cuentas } from "./Cuentas";
import { Enredo } from "./Enredo";
import { Hero } from "./Hero";
import { Mercado } from "./Mercado";
import { Pila } from "./Pila";
import { Pixeles } from "./Pixeles";
import { Precios } from "./Precios";
import { Preguntas } from "./Preguntas";
import "./landing.css";

const t = textos.landing;
export function Portada({ conSesion }: { conSesion: boolean }) {
  const entrada = conSesion ? "/inicio" : "/login";
  const empezar = conSesion ? t.irAlPanel : t.empezar;

  return (
    <main>
      <Hero conSesion={conSesion} />
      <Animaciones>
        <Como />

        <Enredo />

        <Pixeles color="#4b30d9" orden={11} />
        <Cuentas />

        <Pila />

        <Pixeles color="#c8f169" orden={13} />
        <Precios entrada={entrada} empezar={empezar} />

        <Mercado />

        <Preguntas />

        <Pixeles color="#5b3df5" orden={16} />
        <Cierre entrada={entrada} empezar={empezar} />
      </Animaciones>
    </main>
  );
}
