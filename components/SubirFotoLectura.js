"use client";
// Subir una foto a una parte de la reseña (reseña, ambiente o personajes).
// La achicamos en el navegador (para que pese poco), la guardamos en Supabase
// Storage, en tu carpeta, y luego la apuntamos en la lista de fotos del libro.
import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { crearClienteNavegador } from "@/lib/supabase/client";
import { agregarFoto } from "@/app/lectora/[id]/libro/[lecturaId]/acciones";

const LADO_MAXIMO = 1200; // píxeles del lado más largo

// Achica la imagen (sin recortarla) y la convierte en WebP
async function achicar(archivo) {
  const imagen = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(imagen.width, imagen.height));
  const lienzo = document.createElement("canvas");
  lienzo.width = Math.round(imagen.width * escala);
  lienzo.height = Math.round(imagen.height * escala);
  lienzo.getContext("2d").drawImage(imagen, 0, 0, lienzo.width, lienzo.height);
  return new Promise((resolver, fallar) =>
    lienzo.toBlob((blob) => (blob ? resolver(blob) : fallar()), "image/webp", 0.82)
  );
}

const MENSAJES = {
  archivo: "Esa imagen no vale. Prueba con otra (PNG, JPG o WebP, máximo 15 MB). 🌷",
  maximo: "Ya tienes el máximo de fotos en esta parte. Quita alguna para poner otra.",
  datos: "No pudimos guardar la foto. Inténtalo de nuevo. 🌷",
  guardar: "No pudimos guardar la foto. ¿Ya corriste el SQL de las fotos en Supabase? 🛠️",
  subir: "No pudimos subir la foto. Inténtalo de nuevo en un ratito. 🌷",
};

export default function SubirFotoLectura({ lectoraId, lecturaId, seccion, pista }) {
  const [estado, setEstado] = useState("listo"); // listo | subiendo | un código de MENSAJES
  const [pie, setPie] = useState("");
  const campo = useRef(null);
  const router = useRouter();
  const idPie = `pie-${seccion}`;

  async function alElegir(evento) {
    const archivo = evento.target.files?.[0];
    if (!archivo) return;
    if (!archivo.type.startsWith("image/") || archivo.size > 15 * 1024 * 1024) {
      setEstado("archivo");
      return;
    }

    setEstado("subiendo");
    const supabase = crearClienteNavegador();
    const ruta = `${lectoraId}/${lecturaId}/${crypto.randomUUID()}.webp`;
    try {
      const imagen = await achicar(archivo);
      const { error } = await supabase.storage
        .from("fotos-lecturas")
        .upload(ruta, imagen, { contentType: "image/webp" });
      if (error) throw error;
    } catch {
      setEstado("subir");
      if (campo.current) campo.current.value = "";
      return;
    }

    const { data } = supabase.storage.from("fotos-lecturas").getPublicUrl(ruta);
    const { error } = await agregarFoto({ lecturaId, seccion, url: data.publicUrl, pie });
    if (error) {
      // Si no se pudo apuntar, borramos la imagen para no dejarla huérfana
      await supabase.storage.from("fotos-lecturas").remove([ruta]);
      setEstado(error);
    } else {
      setEstado("listo");
      setPie("");
      router.refresh();
    }
    if (campo.current) campo.current.value = "";
  }

  const subiendo = estado === "subiendo";

  return (
    <div className="subir-foto">
      <div className="subir-foto-fila">
        <label htmlFor={idPie} className="solo-lectores">
          Texto de la foto (opcional)
        </label>
        <input
          id={idPie}
          value={pie}
          onChange={(e) => setPie(e.target.value)}
          maxLength={120}
          placeholder={pista}
          className="campo"
          disabled={subiendo}
        />
        <label className="boton-secundario">
          {subiendo ? "Subiendo…" : "📷 Subir foto"}
          <input
            ref={campo}
            type="file"
            accept="image/png, image/jpeg, image/webp"
            className="solo-lectores"
            onChange={alElegir}
            disabled={subiendo}
          />
        </label>
      </div>
      {MENSAJES[estado] && (
        <p className="aviso" role="alert">
          {MENSAJES[estado]}
        </p>
      )}
    </div>
  );
}
