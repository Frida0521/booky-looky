// La reseña de un libro: las estrellas, qué te pareció, cómo imaginas el
// ambiente y a los personajes, cada parte con su texto y sus fotos.
// Si es tuya, puedes escribirla, subir fotos y quitarlas.
import Estrellas from "@/components/Estrellas";
import SubirFotoLectura from "@/components/SubirFotoLectura";
import { MAXIMO_FOTOS, SECCIONES_RESENA } from "@/lib/tablero";
import { guardarResena, quitarFoto } from "@/app/lectora/[id]/libro/[lecturaId]/acciones";

export default function ResenaConFotos({ lectura, fotos, esMia, nombre, lectoraId, lecturaId, guardada }) {
  const partes = SECCIONES_RESENA.map((seccion) => ({
    ...seccion,
    texto: lectura[seccion.valor],
    fotos: fotos.filter((f) => f.seccion === seccion.valor),
  }));
  const estrellas = lectura.calificacion ?? 0;
  const tieneTexto = estrellas > 0 || partes.some((p) => p.texto);
  const tieneAlgo = tieneTexto || partes.some((p) => p.fotos.length > 0);

  // Si no es tuya y no hay nada escrito, solo un mensajito
  if (!esMia && !tieneAlgo) {
    return (
      <p className="tarjeta tarjeta-ancha opcional">
        {nombre} todavía no escribió su reseña de este libro. 🌱
      </p>
    );
  }

  return (
    <section id="resena" className="tarjeta tarjeta-ancha resena-libro" aria-labelledby="titulo-resena">
      <h2 id="titulo-resena" className="estanteria-titulo">
        {esMia ? "📖 Mi reseña" : `📖 La reseña de ${nombre}`}
      </h2>

      {estrellas > 0 ? (
        <Estrellas cuantas={estrellas} grande />
      ) : (
        esMia && <p className="opcional">Todavía no le diste estrellas. ⭐</p>
      )}

      {guardada && esMia && (
        <p className="aviso aviso-feliz" role="status">
          ¡Reseña guardada! 💌
        </p>
      )}

      {partes.map((parte) => {
        if (!esMia && !parte.texto && parte.fotos.length === 0) return null;
        return (
          <div key={parte.valor} className={`resena-parte resena-${parte.valor}`}>
            <h3 className="resena-pregunta">
              <span aria-hidden="true">{parte.emoji}</span> {parte.pregunta}
            </h3>

            {parte.texto ? (
              <p className="resena-texto">{parte.texto}</p>
            ) : (
              esMia && <p className="opcional">{parte.ayuda}</p>
            )}

            {parte.fotos.length > 0 && (
              <ul className="fotos-resena">
                {parte.fotos.map((foto, i) => (
                  <li key={foto.id} className="foto-polaroid">
                    <a href={foto.url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={foto.url}
                        alt={foto.pie || `Foto ${i + 1}: ${parte.pregunta}`}
                        loading="lazy"
                      />
                    </a>
                    {foto.pie && <p className="foto-pie">{foto.pie}</p>}
                    {esMia && (
                      <form action={quitarFoto}>
                        <input type="hidden" name="id" value={foto.id} />
                        <input type="hidden" name="lectura_id" value={lecturaId} />
                        <button type="submit" className="boton-enlace">
                          Quitar foto
                        </button>
                      </form>
                    )}
                  </li>
                ))}
              </ul>
            )}

            {esMia && parte.fotos.length < MAXIMO_FOTOS && (
              <SubirFotoLectura
                lectoraId={lectoraId}
                lecturaId={lecturaId}
                seccion={parte.valor}
                pista={parte.pista}
              />
            )}
          </div>
        );
      })}

      {esMia && (
        <details className="escribir-resena" open={!tieneTexto}>
          <summary className="boton-rosa">
            {tieneTexto ? "✏️ Editar mis respuestas" : "✏️ Escribir mi reseña"}
          </summary>
          <form action={guardarResena} className="decorar-formulario">
            <input type="hidden" name="lectura_id" value={lecturaId} />

            <fieldset className="elegir-estrellas">
              <legend className="etiqueta">⭐ ¿Cuántas estrellas le das?</legend>
              {[1, 2, 3, 4, 5].map((n) => (
                <label key={n} className="estrella">
                  <input
                    type="radio"
                    name="calificacion"
                    value={n}
                    defaultChecked={estrellas === n}
                    className="solo-lectores"
                  />
                  <span aria-hidden="true">★</span>
                  <span className="solo-lectores">
                    {n} {n === 1 ? "estrella" : "estrellas"}
                  </span>
                </label>
              ))}
              <label className="sin-estrellas">
                <input type="radio" name="calificacion" value={0} defaultChecked={estrellas === 0} />
                Sin calificar
              </label>
            </fieldset>

            {partes.map((parte) => (
              <div key={parte.valor} className="campo-con-etiqueta">
                <label htmlFor={`texto-${parte.valor}`} className="etiqueta">
                  {parte.emoji} {parte.pregunta}
                </label>
                <textarea
                  id={`texto-${parte.valor}`}
                  name={parte.valor}
                  maxLength={2000}
                  rows={4}
                  placeholder={parte.ayuda}
                  className="campo campo-texto"
                  defaultValue={parte.texto ?? ""}
                />
              </div>
            ))}
            <button type="submit" className="boton-rosa">
              Guardar mi reseña
            </button>
          </form>
        </details>
      )}
    </section>
  );
}
