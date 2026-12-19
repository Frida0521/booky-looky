// Las estanterías de libros de una lectora, agrupadas por estado.
// Si "editable" es true (es tu biblioteca), cada libro tiene botones para cambiarlo.
import Link from "next/link";
import { ESTADOS } from "@/lib/lecturas";
import Portada from "@/components/Portada";
import Estrellas from "@/components/Estrellas";
import { cambiarEstado, quitarLectura } from "@/app/biblioteca/acciones";

export default function Estanteria({ lecturas, lectoraId, editable = false }) {
  if (lecturas.length === 0) {
    return (
      <p className="estanteria-vacia">
        {editable
          ? "Tu estantería está vacía. ¡Añade tu primer libro! 🌷"
          : "Todavía no ha añadido libros. 🌷"}
      </p>
    );
  }

  return ESTADOS.map(({ valor, titulo }) => {
    const libros = lecturas.filter((l) => l.estado === valor);
    if (libros.length === 0) return null;

    return (
      <section key={valor} className={`estanteria estanteria-${valor}`}>
        <h2 className="estanteria-titulo">{titulo}</h2>
        <ul className="libros">
          {libros.map((libro) => (
            <li key={libro.id} className="libro">
              <Link
                href={`/lectora/${lectoraId}/libro/${libro.id}`}
                className="libro-enlace"
                aria-label={`${libro.titulo}${libro.autora ? `, de ${libro.autora}` : ""}`}
              >
                <Portada
                  titulo={libro.titulo}
                  autora={libro.autora}
                  portadaUrl={libro.portada_url}
                />
              </Link>
              {libro.calificacion && <Estrellas cuantas={libro.calificacion} />}

              {editable && (
                <div className="libro-acciones">
                  <form action={cambiarEstado} className="libro-estado">
                    <input type="hidden" name="id" value={libro.id} />
                    <label className="solo-lectores" htmlFor={`estado-${libro.id}`}>
                      Estado de {libro.titulo}
                    </label>
                    <select
                      id={`estado-${libro.id}`}
                      name="estado"
                      defaultValue={libro.estado}
                    >
                      {ESTADOS.map((e) => (
                        <option key={e.valor} value={e.valor}>
                          {e.corto}
                        </option>
                      ))}
                    </select>
                    <button type="submit">Cambiar</button>
                  </form>
                  <form action={quitarLectura}>
                    <input type="hidden" name="id" value={libro.id} />
                    <button
                      type="submit"
                      className="boton-quitar"
                      aria-label={`Quitar ${libro.titulo}`}
                    >
                      Quitar
                    </button>
                  </form>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>
    );
  });
}
