// Cosas del visión board: fondos, tipos de pin y reproductores de música.

export const FONDOS = [
  { valor: "bosque", nombre: "Bosque", emoji: "🌿" },
  { valor: "cafe", nombre: "Café lluvioso", emoji: "☕" },
  { valor: "noche", nombre: "Noche estrellada", emoji: "🌙" },
  { valor: "fresas", nombre: "Jardín de fresas", emoji: "🌸" },
  { valor: "mar", nombre: "Mar", emoji: "🌊" },
  { valor: "biblioteca", nombre: "Biblioteca antigua", emoji: "🕯️" },
];
export const VALORES_FONDO = FONDOS.map((f) => f.valor);

export const TIPOS_PIN = [
  { valor: "idea", nombre: "Idea", emoji: "💡" },
  { valor: "frase", nombre: "Frase favorita", emoji: "❤️" },
  { valor: "llorar", nombre: "Me hizo llorar", emoji: "😭" },
  { valor: "pregunta", nombre: "Pregunta", emoji: "🤔" },
  { valor: "giro", nombre: "Giro", emoji: "🔥" },
];
export const VALORES_TIPO_PIN = TIPOS_PIN.map((t) => t.valor);

export function tipoPin(valor) {
  return TIPOS_PIN.find((t) => t.valor === valor) ?? TIPOS_PIN[0];
}

// Convierte un enlace de Spotify o YouTube en la dirección de su reproductor.
// Si el enlace no es de Spotify ni de YouTube, devuelve null (no se muestra nada).
export function reproductorDe(enlace) {
  let url;
  try {
    url = new URL(enlace);
  } catch {
    return null;
  }
  if (url.protocol !== "https:") return null;

  // Spotify: open.spotify.com/playlist/ID (también album, track, episode, show)
  if (url.hostname === "open.spotify.com") {
    const partes = url.pathname.split("/").filter(Boolean);
    // A veces el enlace trae el idioma delante: /intl-es/playlist/ID
    if (partes[0]?.startsWith("intl-")) partes.shift();
    const [tipo, id] = partes;
    const tiposValidos = ["playlist", "album", "track", "episode", "show"];
    if (tiposValidos.includes(tipo) && /^[A-Za-z0-9]+$/.test(id ?? "")) {
      return { tipo: "spotify", src: `https://open.spotify.com/embed/${tipo}/${id}` };
    }
    return null;
  }

  // YouTube: lista de reproducción o video
  const hostsYoutube = ["www.youtube.com", "youtube.com", "m.youtube.com", "music.youtube.com"];
  const lista = url.searchParams.get("list");
  const esIdValido = (id) => /^[A-Za-z0-9_-]+$/.test(id ?? "");

  if (hostsYoutube.includes(url.hostname)) {
    if (lista && esIdValido(lista)) {
      return {
        tipo: "youtube",
        src: `https://www.youtube-nocookie.com/embed/videoseries?list=${lista}`,
      };
    }
    const video = url.searchParams.get("v");
    if (url.pathname === "/watch" && esIdValido(video)) {
      return { tipo: "youtube", src: `https://www.youtube-nocookie.com/embed/${video}` };
    }
    // Directos y shorts: youtube.com/live/ID o youtube.com/shorts/ID
    const [tipo, id] = url.pathname.split("/").filter(Boolean);
    if (["live", "shorts", "embed"].includes(tipo) && esIdValido(id)) {
      return { tipo: "youtube", src: `https://www.youtube-nocookie.com/embed/${id}` };
    }
    return null;
  }

  if (url.hostname === "youtu.be") {
    const video = url.pathname.slice(1);
    if (esIdValido(video)) {
      return { tipo: "youtube", src: `https://www.youtube-nocookie.com/embed/${video}` };
    }
  }
  return null;
}

// Las partes de la reseña: cada una con su pregunta y sus fotos
export const SECCIONES_RESENA = [
  {
    valor: "resena",
    emoji: "✍️",
    pregunta: "¿Qué te pareció este libro?",
    ayuda: "Lo que sentiste, lo que te gustó, lo que no…",
    pista: "Texto de la foto (ej.: mi edición favorita)",
  },
  {
    valor: "ambiente",
    emoji: "🏞️",
    pregunta: "¿Cómo imaginas el ambiente?",
    ayuda: "Los lugares, el clima, los olores, la época…",
    pista: "¿Qué lugar es? (ej.: la casa del lago)",
  },
  {
    valor: "personajes",
    emoji: "👥",
    pregunta: "¿Cómo imaginas a los personajes principales?",
    ayuda: "Cómo son, cómo se visten, cómo hablan…",
    pista: "¿Quién es? (ej.: Elizabeth Bennet)",
  },
];
export const VALORES_SECCION = SECCIONES_RESENA.map((s) => s.valor);

// Máximo de fotos en cada parte de la reseña
export const MAXIMO_FOTOS = 6;
