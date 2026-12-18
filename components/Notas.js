// "Mis notas": los bloques tipo Notion de una lectura.
// Todas las lectoras los leen; la dueña además los edita, mueve y borra.
import { TIPOS_BLOQUE, lineasDeLista, tipoBloque } from "@/lib/bloques";
import {
  agregarBloque,
  editarBloque,
  moverBloque,
  quitarBloque,
} from "@/app/lectora/[id]/libro/[lecturaId]/acciones";

// Cómo se ve cada tipo de bloque
function ContenidoBloque({ bloque }) {
  switch (bloque.tipo) {
    case "titulo":
      return <h3 className="bloque-titulo">{bloque.contenido}</h3>;
    case "lista":
      return (
        <ul className="bloque-lista">
          {lineasDeLista(bloque.contenido).map((linea, i) => (
            <li key={i}>{linea}</li>
          ))}
        </ul>
      );
    case "cita":
      return <blockquote className="bloque-cita">{bloque.contenido}</blockquote>;
    case "destacado":
      return (
        <p className="bloque-destacado">
          <span aria-hidden="true">💡</span>
          <span>{bloque.contenido}</span>
        </p>
      );
    case "separador":
      return <hr className="bloque-separador" />;
    default:
      return <p className="bloque-texto">{bloque.contenido}</p>;
  }
}

// Los botones de tipo de bloque (como el menú "/" de Notion)
function ElegirTipo({ nombre, elegido }) {
  return (
    <fieldset className="grupo-avatares">
      <legend className="etiqueta">Tipo de bloque</legend>
      <div className="chips">
        {TIPOS_BLOQUE.map((t) => (
          <label key={t.valor} className="chip">
            <input type="radio" name={nombre} value={t.valor} defaultChecked={t.valor === elegido} />
            <span>
              {t.emoji} {t.nombre}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export default function Notas({ bloques, lecturaId, esMia }) {
  if (!esMia && bloques.length === 0) return null;

  return (
    <section className="tarjeta tarjeta-ancha notas" id="notas" aria-labelledby="titulo-notas">
      <h2 id="titulo-notas" className="estanteria-titulo">
        📝 {esMia ? "Mis notas" : "Sus notas"}
      </h2>

      {bloques.length === 0 && (
        <p className="opcional">
          Tu página está en blanco. Añade títulos, textos, listas o citas, como en
          un cuaderno. ✍️
        </p>
      )}

      <div className="bloques">
        {bloques.map((bloque, i) => (
          <div key={bloque.id} className="bloque" id={`bloque-${bloque.id}`}>
            <ContenidoBloque bloque={bloque} />

            {esMia && (
              <div className="bloque-herramientas">
                <form action={moverBloque}>
                  <input type="hidden" name="id" value={bloque.id} />
                  <input type="hidden" name="lectura_id" value={lecturaId} />
                  <input type="hidden" name="direccion" value="arriba" />
                  <button type="submit" disabled={i === 0} aria-label="Subir bloque" title="Subir">
                    ↑
                  </button>
                </form>
                <form action={moverBloque}>
                  <input type="hidden" name="id" value={bloque.id} />
                  <input type="hidden" name="lectura_id" value={lecturaId} />
                  <input type="hidden" name="direccion" value="abajo" />
                  <button
                    type="submit"
                    disabled={i === bloques.length - 1}
                    aria-label="Bajar bloque"
                    title="Bajar"
                  >
                    ↓
                  </button>
                </form>
                <details className="bloque-editar">
                  <summary aria-label="Editar bloque" title="Editar">
                    ✏️
                  </summary>
                  <form action={editarBloque} className="decorar-formulario">
                    <input type="hidden" name="id" value={bloque.id} />
                    <input type="hidden" name="lectura_id" value={lecturaId} />
                    <ElegirTipo nombre="tipo" elegido={bloque.tipo} />
                    <label className="solo-lectores" htmlFor={`contenido-${bloque.id}`}>
                      Contenido del bloque
                    </label>
                    <textarea
                      id={`contenido-${bloque.id}`}
                      name="contenido"
                      maxLength={2000}
                      rows={4}
                      className="campo campo-texto"
                      defaultValue={bloque.contenido}
                    />
                    <button type="submit" className="boton-secundario">
                      Guardar cambios
                    </button>
                  </form>
                </details>
                <form action={quitarBloque}>
                  <input type="hidden" name="id" value={bloque.id} />
                  <input type="hidden" name="lectura_id" value={lecturaId} />
                  <button type="submit" aria-label="Borrar bloque" title="Borrar">
                    🗑️
                  </button>
                </form>
              </div>
            )}
          </div>
        ))}
      </div>

      {esMia && (
        <details className="nuevo-bloque" open={bloques.length === 0}>
          <summary className="boton-secundario">＋ Añadir un bloque</summary>
          <form action={agregarBloque} className="decorar-formulario">
            <input type="hidden" name="lectura_id" value={lecturaId} />
            <ElegirTipo nombre="tipo" elegido="texto" />
            <label htmlFor="contenido-nuevo" className="etiqueta">
              Contenido{" "}
              <span className="opcional">
                (en las listas, una cosa por línea; el separador no necesita texto)
              </span>
            </label>
            <textarea
              id="contenido-nuevo"
              name="contenido"
              maxLength={2000}
              rows={4}
              placeholder="Escribe lo que quieras…"
              className="campo campo-texto"
            />
            <button type="submit" className="boton-rosa">
              Añadir bloque
            </button>
          </form>
        </details>
      )}
    </section>
  );
}
