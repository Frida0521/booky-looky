// Cosas de los clubes de lectura que usan varias páginas.

// Los emojis que se pueden elegir para un club (deben coincidir con la base de datos).
export const EMOJIS_CLUB = ["📚", "🌙", "🍓", "☕", "🌿", "🕯️", "🦋", "🌊"];

// ¿Este error significa "la tabla todavía no existe"?
export const faltaLaTabla = (error) =>
  error?.code === "42P01" || error?.code === "PGRST205" || error?.code === "PGRST200";

// "hace 5 min", "hace 2 h", "hace 3 días" (así no depende de la zona horaria)
export function haceCuanto(iso, ahora = Date.now()) {
  const minutos = Math.max(0, Math.floor((ahora - new Date(iso)) / 60000));
  if (minutos < 1) return "ahora mismo";
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  if (horas < 24) return `hace ${horas} h`;
  const dias = Math.floor(horas / 24);
  return dias === 1 ? "hace 1 día" : `hace ${dias} días`;
}
