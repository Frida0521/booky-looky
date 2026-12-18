// El avatar de una lectora: su imagen si subió una, o su emoji kawaii.
export default function Avatar({ perfil, tamano = "mediano" }) {
  const clase = `avatar-${tamano}`;
  if (perfil?.foto_url) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={perfil.foto_url}
        alt=""
        className={`${clase} avatar-foto`}
        loading="lazy"
      />
    );
  }
  return (
    <span className={clase} aria-hidden="true">
      {perfil?.avatar ?? "🐱"}
    </span>
  );
}
