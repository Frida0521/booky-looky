// La página de inicio: lo que ves al entrar en la web.
import Link from "next/link";
import Logo from "@/components/Logo";
import Booky from "@/components/Booky";

export default function Inicio() {
  return (
    <main className="inicio">
      {/* Brillitos que flotan de fondo (solo decoración) */}
      <div className="destellos" aria-hidden="true">
        <span>✦</span>
        <span>♡</span>
        <span>☆</span>
        <span>✿</span>
        <span>✦</span>
        <span>♡</span>
      </div>

      <p className="logo-portada">
        <Logo grande prioridad />
      </p>

      <div className="titulo-con-booky">
        <Booky tamano={110} className="booky-saluda" />
        <h1 className="titulo">Lee acompañada</h1>
      </div>

      <p className="subtitulo">
        Una librería acogedora donde leer, comentar y compartir tus libros
        favoritos con otras lectoras.
      </p>

      {/* El botón lleva a la página para entrar con tu correo */}
      <Link href="/entrar" className="boton-rosa">
        Sentarme a leer
      </Link>
    </main>
  );
}
