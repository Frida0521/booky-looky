"use client";
// El registro de la sala: quién leyó, qué libro, cuánto tiempo y qué día.
// Las fechas se muestran con la hora de TU dispositivo (por eso es "use client").
import { useSyncExternalStore } from "react";
import Link from "next/link";
import Avatar from "@/components/Avatar";

const nadaQueEscuchar = () => () => {};
// true en el navegador, false en el servidor
function useEnNavegador() {
  return useSyncExternalStore(nadaQueEscuchar, () => true, () => false);
}

// 65 → "1 h 5 min"
export function duracionBonita(minutos) {
  if (minutos < 60) return `${minutos} min`;
  const resto = minutos % 60;
  return `${Math.floor(minutos / 60)} h${resto ? ` ${resto} min` : ""}`;
}

const minutosDe = (s) =>
  Math.round((new Date(s.terminada_en) - new Date(s.empezada_en)) / 60000);

export default function RegistroLectura({ sesiones }) {
  const enNavegador = useEnNavegador();

  if (sesiones.length === 0) {
    return (
      <p className="estanteria-vacia">
        Todavía no hay lecturas en el registro. ¡La primera puede ser la tuya! 📖
      </p>
    );
  }
  if (!enNavegador) return <p className="estanteria-vacia">Cargando el registro… 📜</p>;

  const fecha = new Intl.DateTimeFormat("es", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
  const hora = new Intl.DateTimeFormat("es", { hour: "2-digit", minute: "2-digit" });

  // Agrupamos por día (según la fecha en la que empezó cada sesión)
  const dias = [];
  for (const sesion of sesiones) {
    const dia = fecha.format(new Date(sesion.empezada_en));
    let grupo = dias.at(-1);
    if (grupo?.dia !== dia) {
      grupo = { dia, sesiones: [], minutos: 0 };
      dias.push(grupo);
    }
    grupo.sesiones.push(sesion);
    grupo.minutos += minutosDe(sesion);
  }

  return (
    <div className="registro">
      {dias.map((grupo) => (
        <section key={grupo.dia} className="registro-dia">
          <h3 className="registro-fecha">
            <span>📅 {grupo.dia}</span>
            <span className="registro-total">⏱️ {duracionBonita(grupo.minutos)} en total</span>
          </h3>
          <ul className="registro-lista">
            {grupo.sesiones.map((s) => (
              <li key={s.id} className="registro-fila">
                <Avatar perfil={s.perfiles} />
                <span className="registro-quien">
                  <Link href={`/lectora/${s.lectora_id}`}>
                    <strong>{s.perfiles?.nombre ?? "Una lectora"}</strong>
                  </Link>
                  <span className="dato-lectora">
                    📖{" "}
                    {s.lectura_id ? (
                      <Link href={`/lectora/${s.lectora_id}/libro/${s.lectura_id}`}>
                        {s.titulo}
                      </Link>
                    ) : (
                      s.titulo
                    )}
                  </span>
                </span>
                <span className="registro-tiempo">
                  <strong>{duracionBonita(minutosDe(s))}</strong>
                  <span className="dato-lectora">
                    {hora.format(new Date(s.empezada_en))} –{" "}
                    {hora.format(new Date(s.terminada_en))}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
