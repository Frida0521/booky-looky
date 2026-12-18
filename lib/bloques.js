// Los tipos de bloque de "Mis notas" (como en Notion).
export const TIPOS_BLOQUE = [
  { valor: "texto", nombre: "Texto", emoji: "📝", ayuda: "Escribe lo que quieras…" },
  { valor: "titulo", nombre: "Título", emoji: "🔠", ayuda: "Capítulo 1: el baile" },
  {
    valor: "lista",
    nombre: "Lista",
    emoji: "•",
    ayuda: "Una cosa por línea:\nPersonajes favoritos\nLugares del libro",
  },
  { valor: "cita", nombre: "Cita", emoji: "❝", ayuda: "«Una frase que te encantó»" },
  {
    valor: "destacado",
    nombre: "Nota destacada",
    emoji: "💡",
    ayuda: "Algo importante que no quieres olvidar",
  },
  { valor: "separador", nombre: "Separador", emoji: "➖", ayuda: "" },
];

export const VALORES_TIPO_BLOQUE = TIPOS_BLOQUE.map((t) => t.valor);

export function tipoBloque(valor) {
  return TIPOS_BLOQUE.find((t) => t.valor === valor) ?? TIPOS_BLOQUE[0];
}

// Separa el texto de una lista en sus líneas (sin líneas vacías ni guiones)
export function lineasDeLista(contenido) {
  return contenido
    .split("\n")
    .map((linea) => linea.replace(/^\s*[-•*]\s*/, "").trim())
    .filter(Boolean);
}
