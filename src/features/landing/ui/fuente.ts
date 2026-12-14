import { Anton, Caveat } from "next/font/google";

/** La tipografía de cartel de la landing (`--font-anton`). */
export const anton = Anton({ subsets: ["latin"], weight: "400", variable: "--font-anton" });

/** La letra a mano de los stickers (`--font-caveat`). */
export const caveat = Caveat({ subsets: ["latin"], weight: "700", variable: "--font-caveat" });
