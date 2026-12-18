"use client";
// Subir una imagen como avatar: la recortamos en un cuadrado pequeño
// (para que pese poco) y la guardamos en Supabase Storage, en tu carpeta.
import { useRef, useState } from "react";
import { crearClienteNavegador } from "@/lib/supabase/client";

const TAMANO = 256; // píxeles del cuadrado final

// Recorta el centro de la imagen en un cuadrado y lo convierte en WebP
async function recortarEnCuadrado(archivo) {
  const imagen = await createImageBitmap(archivo);
  const lado = Math.min(imagen.width, imagen.height);
  const lienzo = document.createElement("canvas");
  lienzo.width = TAMANO;
  lienzo.height = TAMANO;
  lienzo
    .getContext("2d")
    .drawImage(
      imagen,
      (imagen.width - lado) / 2,
      (imagen.height - lado) / 2,
      lado,
      lado,
      0,
      0,
      TAMANO,
      TAMANO
    );
  return new Promise((resolver, fallar) =>
    lienzo.toBlob((blob) => (blob ? resolver(blob) : fallar()), "image/webp", 0.85)
  );
}

export default function SubirAvatar({ lectoraId, fotoInicial }) {
  const [foto, setFoto] = useState(fotoInicial ?? "");
  const [estado, setEstado] = useState("listo"); // listo | subiendo | error
  const campo = useRef(null);

  async function alElegir(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith("image/") || archivo.size > 10 * 1024 * 1024) {
      setEstado("error");
      return;
    }

    setEstado("subiendo");
    try {
      const cuadrado = await recortarEnCuadrado(archivo);
      const supabase = crearClienteNavegador();
      const ruta = `${lectoraId}/avatar.webp`;
      const { error } = await supabase.storage
        .from("avatares")
        .upload(ruta, cuadrado, { upsert: true, contentType: "image/webp" });
      if (error) throw error;

      const { data } = supabase.storage.from("avatares").getPublicUrl(ruta);
      // El "?v=" hace que el navegador no enseñe la imagen vieja guardada
      setFoto(`${data.publicUrl}?v=${Date.now()}`);
      setEstado("listo");
    } catch {
      setEstado("error");
    } finally {
      if (campo.current) campo.current.value = "";
    }
  }

  return (
    <div className="subir-avatar">
      <input type="hidden" name="foto_url" value={foto} />

      <div className="subir-avatar-fila">
        {foto ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={foto} alt="Tu imagen de avatar" className="avatar-grande avatar-foto" />
        ) : (
          <span className="subir-avatar-vacio" aria-hidden="true">
            🖼️
          </span>
        )}

        <div className="subir-avatar-botones">
          <label className="boton-secundario">
            {estado === "subiendo" ? "Subiendo…" : foto ? "Cambiar imagen" : "Subir una imagen"}
            <input
              ref={campo}
              type="file"
              accept="image/png, image/jpeg, image/webp"
              className="solo-lectores"
              onChange={alElegir}
              disabled={estado === "subiendo"}
            />
          </label>
          {foto && (
            <button type="button" className="boton-enlace" onClick={() => setFoto("")}>
              Quitar imagen y usar el emoji
            </button>
          )}
        </div>
      </div>

      {estado === "error" && (
        <p className="aviso" role="alert">
          No pudimos subir la imagen. Prueba con otra (PNG o JPG, máximo 10 MB). 🌷
        </p>
      )}
      <p className="opcional">
        Un personaje, un dibujo o un sticker que te guste. Por favor, nada de fotos
        personales. 💕 Se recorta en cuadrado. Pulsa «Guardar mi perfil» para
        que se quede.
      </p>
    </div>
  );
}
