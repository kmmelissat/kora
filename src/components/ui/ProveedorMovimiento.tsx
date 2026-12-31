"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";

/** Toda animación de la app (Animate UI y `motion`) respeta "reducir movimiento" del sistema: los desplazamientos pasan a ser instantáneos. */
export function ProveedorMovimiento({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
