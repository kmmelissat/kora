"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";

const azar = (de: number, a: number) => de + Math.random() * (a - de);
const lluvia = () => Array.from({ length: 28 }, () => ({ left: `${azar(2, 96)}%`, animationDelay: `${azar(0, 0.35)}s`, animationDuration: `${azar(0.6, 0.9)}s`, "--giro": `${azar(-540, 540)}deg` }) as CSSProperties);

/** El botón del cierre: suelta una lluvia corta de monedas y después entra. */
export function BotonMonedas({ href, children }: { href: "/inicio" | "/login"; children: string }) {
  const router = useRouter();
  const [monedas, setMonedas] = useState<CSSProperties[]>([]);
  const espera = useRef<number>(undefined);
  useEffect(() => () => window.clearTimeout(espera.current), []);

  function alTocar(e: MouseEvent) {
    // Abrir en otra pestaña y "menos movimiento" siguen como un enlace normal
    if (e.metaKey || e.ctrlKey || e.shiftKey || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault();
    if (monedas.length) return;
    setMonedas(lluvia());
    espera.current = window.setTimeout(() => {
      setMonedas([]);
      router.push(href);
    }, 900);
  }

  return (
    <>
      <Link href={href} className="btn iman" onClick={alTocar}>
        {children}
      </Link>
      {monedas.length > 0 && (
        <span className="lluvia" aria-hidden="true">
          {monedas.map((estilo, i) => (
            <i key={i} style={estilo}>
              $
            </i>
          ))}
        </span>
      )}
    </>
  );
}
