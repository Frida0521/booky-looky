// Portadas reales de libros, de Open Library (gratis y sin claves).
// https://openlibrary.org/dev/docs/api/search

// La dirección de la portada a partir de su número. Tamaños: S, M o L.
export function urlPortada(coverId, tamano = "M") {
  return `https://covers.openlibrary.org/b/id/${coverId}-${tamano}.jpg`;
}

// Solo aceptamos portadas de Open Library (igual que la base de datos)
const FORMA_PORTADA = /^https:\/\/covers\.openlibrary\.org\/b\/id\/[0-9]{1,12}-[SML]\.jpg$/;
export function esPortadaValida(url) {
  return FORMA_PORTADA.test(url);
}

// Busca libros por título (y autor/a). Se usa desde el navegador.
export async function buscarLibros(texto, senal) {
  const parametros = new URLSearchParams({
    q: texto,
    fields: "key,title,author_name,cover_i",
    limit: "8",
    lang: "es",
  });
  const respuesta = await fetch(`https://openlibrary.org/search.json?${parametros}`, {
    signal: senal,
  });
  if (!respuesta.ok) throw new Error("No se pudo buscar");
  const datos = await respuesta.json();
  return (datos.docs ?? []).map((libro) => ({
    clave: libro.key,
    titulo: libro.title,
    autora: libro.author_name?.[0] ?? "",
    portada: libro.cover_i ? urlPortada(libro.cover_i) : "",
  }));
}
