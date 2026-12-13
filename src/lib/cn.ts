import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Une clases de Tailwind (lo usan los componentes de shadcn). */
export const cn = (...clases: ClassValue[]) => twMerge(clsx(clases));
