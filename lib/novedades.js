// Cosas de las novedades que usan varias partes de la web.

// Lee un enlace de internet y dice de qué sitio es (para la etiqueta de la noticia)
export function sitioDe(enlace) {
  try {
    const { hostname } = new URL(enlace);
    const sitio = hostname.replace(/^www\./, "");
    if (sitio === "substack.com" || sitio.endsWith(".substack.com")) {
      return { nombre: "Substack", emoji: "📰" };
    }
    if (sitio === "medium.com" || sitio.endsWith(".medium.com")) {
      return { nombre: "Medium", emoji: "✍️" };
    }
    if (sitio === "youtube.com" || sitio === "youtu.be") {
      return { nombre: "YouTube", emoji: "🎬" };
    }
    return { nombre: sitio, emoji: "🔗" };
  } catch {
    return { nombre: "internet", emoji: "🔗" };
  }
}

// ¿Es un enlace web normal (http o https) y no demasiado largo?
export function esEnlaceValido(enlace) {
  if (enlace.length > 500 || /\s/.test(enlace)) return false;
  try {
    const url = new URL(enlace);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}
