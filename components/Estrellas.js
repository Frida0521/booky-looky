// La calificación de un libro: de 1 a 5 estrellas.
export default function Estrellas({ cuantas, grande = false }) {
  const texto = `${cuantas} de 5 estrellas`;
  return (
    <p className={`estrellas${grande ? " estrellas-grandes" : ""}`} role="img" aria-label={texto} title={texto}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= cuantas ? "estrella-llena" : "estrella-vacia"}>
          ★
        </span>
      ))}
    </p>
  );
}
