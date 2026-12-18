"use client";
// Campos "Título" y "Autor/a" con buscador: mientras escribes el título,
// te enseña libros de Open Library con su portada. Si eliges uno, rellena
// el autor/a y guarda su portada. Si no, puedes escribirlo a mano.
import { useEffect, useRef, useState } from "react";
import { buscarLibros } from "@/lib/portadas";

export default function BuscadorLibro({
  nombreTitulo = "titulo",
  nombreAutora = "autora",
  etiquetaTitulo = "Título",
  placeholderTitulo = "Orgullo y prejuicio",
  placeholderAutora = "Jane Austen",
}) {
  const [titulo, setTitulo] = useState("");
  const [autora, setAutora] = useState("");
  const [portada, setPortada] = useState("");
  const [resultados, setResultados] = useState([]);
  const [buscando, setBuscando] = useState(false);
  const [abierto, setAbierto] = useState(false);
  const campoTitulo = useRef(null);

  // Cuando el formulario se envía y se vacía, vaciamos también el buscador
  useEffect(() => {
    const formulario = campoTitulo.current?.form;
    if (!formulario) return;
    const vaciar = () => {
      setTitulo("");
      setAutora("");
      setPortada("");
      setResultados([]);
      setAbierto(false);
    };
    formulario.addEventListener("reset", vaciar);
    return () => formulario.removeEventListener("reset", vaciar);
  }, []);

  // Buscamos un ratito después de que deje de escribir (no en cada letra)
  useEffect(() => {
    const texto = titulo.trim();
    if (!abierto || texto.length < 3) return;

    const control = new AbortController();
    const espera = setTimeout(async () => {
      setBuscando(true);
      try {
        setResultados(await buscarLibros(texto, control.signal));
      } catch {
        if (!control.signal.aborted) setResultados([]);
      } finally {
        if (!control.signal.aborted) setBuscando(false);
      }
    }, 400);

    return () => {
      clearTimeout(espera);
      control.abort();
    };
  }, [titulo, abierto]);

  function elegir(libro) {
    setTitulo(libro.titulo.slice(0, 150));
    setAutora(libro.autora.slice(0, 100));
    setPortada(libro.portada);
    setAbierto(false);
  }

  const mostrarLista = abierto && titulo.trim().length >= 3;

  return (
    <>
      <div className="campo-con-etiqueta buscador-libro">
        <label htmlFor={nombreTitulo} className="etiqueta">
          {etiquetaTitulo}
        </label>
        <input
          ref={campoTitulo}
          id={nombreTitulo}
          name={nombreTitulo}
          required
          maxLength={150}
          autoComplete="off"
          placeholder={placeholderTitulo}
          className="campo"
          value={titulo}
          onChange={(e) => {
            setTitulo(e.target.value);
            setPortada(""); // si cambia el título, la portada ya no vale
            setAbierto(true);
          }}
          onKeyDown={(e) => e.key === "Escape" && setAbierto(false)}
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={mostrarLista}
          aria-controls={`${nombreTitulo}-resultados`}
        />
        <input type="hidden" name="portada_url" value={portada} />

        {mostrarLista && (
          <div className="resultados-libro" id={`${nombreTitulo}-resultados`}>
            {buscando && <p className="resultado-aviso">Buscando portadas… 🔎</p>}
            {!buscando && resultados.length === 0 && (
              <p className="resultado-aviso">
                No encontramos ese libro. Puedes escribirlo a mano. ✍️
              </p>
            )}
            <ul>
              {resultados.map((libro) => (
                <li key={libro.clave}>
                  <button type="button" onClick={() => elegir(libro)}>
                    {libro.portada ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={libro.portada} alt="" loading="lazy" />
                    ) : (
                      <span className="sin-portada" aria-hidden="true">
                        📕
                      </span>
                    )}
                    <span>
                      <strong>{libro.titulo}</strong>
                      {libro.autora && <span>{libro.autora}</span>}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              className="boton-enlace"
              onClick={() => setAbierto(false)}
            >
              Cerrar y escribirlo a mano
            </button>
          </div>
        )}

        {portada && (
          <p className="portada-elegida">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={portada} alt="" />
            <span>Portada elegida ✨</span>
            <button type="button" className="boton-enlace" onClick={() => setPortada("")}>
              Quitar
            </button>
          </p>
        )}
      </div>

      <div className="campo-con-etiqueta">
        <label htmlFor={nombreAutora} className="etiqueta">
          Autor/a <span className="opcional">(opcional)</span>
        </label>
        <input
          id={nombreAutora}
          name={nombreAutora}
          maxLength={100}
          placeholder={placeholderAutora}
          className="campo"
          value={autora}
          onChange={(e) => setAutora(e.target.value)}
        />
      </div>
    </>
  );
}
