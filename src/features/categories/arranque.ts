import { RUBROS, type RubroId } from "@/features/catalog/rubros";

/**
 * Las categorías con las que se puede arrancar según lo que vende el negocio. Están escritas como las diría quien vende
 * («Cases», «Vestidos»), no como las del catálogo de Explorar: son solo una ayuda para no empezar en blanco, y se pueden
 * cambiar o quitar. Cada una se vincula sola con la categoría de Explorar que más se le parece.
 */
export const ARRANQUE: Record<RubroId, readonly string[]> = {
  ropa: ["Blusas", "Vestidos", "Pantalones", "Chaquetas", "Calzado", "Bolsos", "Accesorios"],
  belleza: ["Maquillaje", "Cuidado de la piel", "Cabello", "Uñas", "Perfumes", "Accesorios"],
  comida: ["Postres", "Bebidas", "Comida preparada", "Panadería", "Snacks", "Por encargo"],
  hogar: ["Decoración", "Cocina", "Plantas", "Velas", "Textiles", "Organización"],
  tecnologia: ["Cases", "Protectores", "Cargadores", "Cables", "Audio", "Accesorios"],
  musica: ["Libros", "Discos", "Instrumentos", "Accesorios"],
  mascotas: ["Comida", "Juguetes", "Camas", "Paseo", "Higiene", "Accesorios"],
  ninos: ["Ropa", "Juguetes", "Bebés", "Escolar", "Accesorios"],
  joyeria: ["Aretes", "Collares", "Pulseras", "Anillos", "Relojes"],
  arte: ["Pinturas", "Manualidades", "Cerámica", "Tejidos", "Por encargo"],
  papeleria: ["Cuadernos", "Escritura", "Stickers", "Regalos", "Escolar"],
  deportes: ["Ropa deportiva", "Calzado", "Equipo", "Suplementos", "Accesorios"],
  salud: ["Vitaminas", "Cuidado personal", "Naturales", "Equipo"],
  fiestas: ["Globos", "Decoración", "Recuerdos", "Arreglos", "Por encargo"],
  autos: ["Accesorios", "Limpieza", "Repuestos", "Audio"],
  otros: [],
};

/** Los rubros para elegir, con el nombre que ya usa Explorar */
export const OPCIONES_RUBRO: readonly { id: RubroId; nombre: string }[] = RUBROS.map((r) => ({ id: r.id, nombre: r.nombre }));

export const esRubro = (valor: unknown): valor is RubroId => typeof valor === "string" && RUBROS.some((r) => r.id === valor);
