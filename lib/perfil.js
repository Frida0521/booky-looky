// Cosas del perfil que usan varias páginas.

// Los avatares kawaii que se pueden elegir (deben coincidir con la base de datos).
export const AVATARES = ["🐱", "🐰", "🐻", "🦊", "🐸", "🐼", "🐧", "🦉"];

// Busca el perfil de una lectora. Devuelve { perfil, faltaTabla }.
export async function leerPerfil(supabase, id) {
  const { data, error } = await supabase
    .from("perfiles")
    .select("nombre, avatar, foto_url, libro_favorito")
    .eq("id", id)
    .maybeSingle();

  // Este código de error significa "la tabla todavía no existe"
  const faltaTabla = error?.code === "42P01" || error?.code === "PGRST205";
  return { perfil: data, faltaTabla, error };
}

// ¿Este texto tiene forma de id de Supabase (uuid)? Evita buscar direcciones inventadas.
export function esIdValido(texto) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    texto
  );
}
