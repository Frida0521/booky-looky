// Cosas de las lecturas (libros) que usan varias páginas.

// Los estados posibles de un libro, en el orden en que se muestran las estanterías
export const ESTADOS = [
  { valor: "leyendo", titulo: "📖 Leyendo ahora", corto: "Leyendo" },
  { valor: "terminado", titulo: "✅ Terminados", corto: "Terminado" },
  { valor: "quiero_leer", titulo: "🌱 Quiero leer", corto: "Quiero leer" },
];

export const VALORES_ESTADO = ESTADOS.map((e) => e.valor);

export function nombreEstado(valor) {
  return ESTADOS.find((e) => e.valor === valor)?.corto ?? valor;
}

// Cada libro recibe un color de la paleta según su título (siempre el mismo).
// Los colores están en globals.css (--lomo-1 … --lomo-8): pastel de día y neón de noche.
const COLORES_LOMO = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `var(--lomo-${n})`);
export function colorDelLibro(titulo) {
  let suma = 0;
  for (const letra of titulo) suma += letra.codePointAt(0);
  return COLORES_LOMO[suma % COLORES_LOMO.length];
}

// Lee las lecturas de una lectora, de la más nueva a la más vieja
export async function leerLecturas(supabase, lectoraId) {
  const { data, error } = await supabase
    .from("lecturas")
    .select("id, titulo, autora, estado, portada_url, calificacion")
    .eq("lectora_id", lectoraId)
    .order("creado_en", { ascending: false });

  const faltaTabla = error?.code === "42P01" || error?.code === "PGRST205";
  return { lecturas: data ?? [], faltaTabla };
}
