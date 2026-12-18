// La página de inicio: lo que ves al entrar en la web.
export default function Inicio() {
  return (
    <main className="inicio">
      <p className="logo">
        <span aria-hidden="true">📚</span> Booky Looky
      </p>

      <h1 className="titulo">Lee acompañada</h1>

      <p className="subtitulo">
        Una librería acogedora donde leer, comentar y compartir tus libros
        favoritos con otras lectoras.
      </p>

      {/* Por ahora el botón no hace nada. Más adelante abrirá tu cuenta. */}
      <button type="button" className="boton-rosa">
        Sentarme a leer
      </button>
    </main>
  );
}
