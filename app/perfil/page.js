// Página para crear o editar el perfil de la lectora.
import Link from "next/link";
import { redirect } from "next/navigation";
import { crearClienteServidor } from "@/lib/supabase/server";
import { AVATARES, leerPerfil } from "@/lib/perfil";
import { guardarPerfil } from "./acciones";
import Logo from "@/components/Logo";
import SubirAvatar from "@/components/SubirAvatar";

const MENSAJES_ERROR = {
  datos: "Revisa el formulario: el nombre es obligatorio (máximo 40 letras).",
  guardar: "No pudimos guardar tu perfil. Inténtalo de nuevo en un ratito. 🌷",
  foto: "Esa imagen no se pudo guardar. Prueba a subirla otra vez. 🖼️",
};

export default async function Perfil({ searchParams }) {
  const { error } = await searchParams;

  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const lectora = data?.claims;
  if (!lectora) redirect("/entrar");

  const { perfil, faltaTabla } = await leerPerfil(supabase, lectora.sub);
  const avatarElegido = perfil?.avatar ?? AVATARES[0];

  return (
    <main className="inicio">
      <Link href="/biblioteca" className="logo">
        <Logo />
      </Link>

      <form className="tarjeta" action={guardarPerfil}>
        <h1 className="titulo-tarjeta">
          {perfil ? "Editar mi perfil" : "Crear mi perfil"}
        </h1>

        {faltaTabla && (
          <p className="aviso" role="alert">
            Falta crear la tabla de perfiles en Supabase (mira el README).
          </p>
        )}
        {error && MENSAJES_ERROR[error] && (
          <p className="aviso" role="alert">
            {MENSAJES_ERROR[error]}
          </p>
        )}

        <label htmlFor="nombre" className="etiqueta">
          ¿Cómo te llamamos?
        </label>
        <input
          id="nombre"
          name="nombre"
          required
          maxLength={40}
          placeholder="Tu nombre o apodo"
          className="campo"
          defaultValue={perfil?.nombre ?? ""}
        />

        <fieldset className="grupo-avatares">
          <legend className="etiqueta">Elige tu avatar</legend>
          <div className="avatares">
            {AVATARES.map((avatar) => (
              <label key={avatar} className="avatar-opcion">
                <input
                  type="radio"
                  name="avatar"
                  value={avatar}
                  defaultChecked={avatar === avatarElegido}
                />
                <span aria-hidden="true">{avatar}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="grupo-avatares">
          <legend className="etiqueta">
            O sube tu propia imagen <span className="opcional">(opcional)</span>
          </legend>
          <SubirAvatar lectoraId={lectora.sub} fotoInicial={perfil?.foto_url} />
        </fieldset>

        <label htmlFor="libro_favorito" className="etiqueta">
          Tu libro favorito <span className="opcional">(opcional)</span>
        </label>
        <input
          id="libro_favorito"
          name="libro_favorito"
          maxLength={120}
          placeholder="Por ejemplo: Mujercitas"
          className="campo"
          defaultValue={perfil?.libro_favorito ?? ""}
        />

        <button type="submit" className="boton-rosa" disabled={faltaTabla}>
          Guardar mi perfil
        </button>
      </form>
    </main>
  );
}
