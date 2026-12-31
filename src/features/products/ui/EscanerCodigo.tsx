"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { BotonIcono } from "@/components/ui/BotonIcono";
import { BotonKora } from "@/components/ui/BotonesKora";
import { Icon } from "@/components/ui/Icon";
import { textos } from "@/lib/textos";

const t = textos.productos.form.barras;

// El lector de códigos que ya trae el navegador (Chrome en Android). No está en los tipos de TypeScript.
type Detectado = { rawValue: string };
type Detector = { detect: (fuente: HTMLVideoElement) => Promise<Detectado[]> };
type ConstructorDetector = new (opciones?: { formats?: string[] }) => Detector;

const FORMATOS = ["ean_13", "ean_8", "upc_a", "upc_e", "code_128", "code_39", "itf"];
const CADA_CUANTO = 250;

/** Solo en un celular o tableta (puntero táctil) cuyo navegador sepa leer códigos: en la computadora, el campo se escribe o recibe un lector USB. */
const puedeEscanear = () => "BarcodeDetector" in window && window.matchMedia("(pointer: coarse)").matches;
const sinCambios = () => () => {};

/** El botón de la cámara junto al campo del código de barras. No aparece si el aparato no puede leerlos. */
export function EscanerCodigo({ onLeido }: { onLeido: (codigo: string) => void }) {
  const disponible = useSyncExternalStore(sinCambios, puedeEscanear, () => false);
  const [abierto, setAbierto] = useState(false);
  if (!disponible) return null;
  return (
    <>
      <BotonIcono icono="camara" etiqueta={t.escanear} onClick={() => setAbierto(true)} />
      {abierto && (
        <Camara
          onLeido={(codigo) => {
            setAbierto(false);
            onLeido(codigo);
          }}
          onCerrar={() => setAbierto(false)}
        />
      )}
    </>
  );
}

function Camara({ onLeido, onCerrar }: { onLeido: (codigo: string) => void; onCerrar: () => void }) {
  const video = useRef<HTMLVideoElement>(null);
  const [sinCamara, setSinCamara] = useState(false);
  const alLeer = useEffectEvent(onLeido);

  useEffect(() => {
    let parar = false;
    let flujo: MediaStream | undefined;
    let reloj: ReturnType<typeof setInterval> | undefined;
    (async () => {
      try {
        flujo = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: "environment" } } });
        const pantalla = video.current;
        if (parar || !pantalla) return;
        pantalla.srcObject = flujo;
        await pantalla.play();
        const Detector = (window as unknown as { BarcodeDetector: ConstructorDetector }).BarcodeDetector;
        const detector = new Detector({ formats: FORMATOS });
        reloj = setInterval(async () => {
          try {
            const [primero] = await detector.detect(pantalla);
            if (primero?.rawValue && !parar) {
              parar = true;
              alLeer(primero.rawValue);
            }
          } catch {
            // un cuadro que no se pudo leer: se intenta con el siguiente
          }
        }, CADA_CUANTO);
      } catch {
        if (!parar) setSinCamara(true);
      }
    })();
    return () => {
      parar = true;
      if (reloj) clearInterval(reloj);
      flujo?.getTracks().forEach((pista) => pista.stop());
    };
  }, []);

  return (
    <div role="dialog" aria-modal="true" aria-label={t.escanear} className="fixed inset-0 z-[100] flex flex-col bg-black text-white">
      <div className="flex items-center gap-3 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
        <button type="button" onClick={onCerrar} aria-label={t.cerrar} className="flex size-10 items-center justify-center rounded-xl bg-white/15">
          <Icon nombre="x" className="size-5" />
        </button>
        <p className="text-base font-semibold">{t.escanear}</p>
      </div>
      <div className="relative flex-1 overflow-hidden">
        <video ref={video} muted playsInline className="absolute inset-0 size-full object-cover" />
        <div aria-hidden="true" className="absolute top-1/2 left-1/2 h-40 w-72 -translate-x-1/2 -translate-y-1/2 rounded-2xl border-2 border-lima-9" />
      </div>
      <div className="flex flex-col items-center gap-4 px-6 pt-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-center">
        <p className="text-base">{sinCamara ? t.sinCamara : t.apunta}</p>
        <BotonKora type="button" variante="secundario" onClick={onCerrar}>
          {t.escribirlo}
        </BotonKora>
      </div>
    </div>
  );
}
