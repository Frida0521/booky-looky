// Booky, la mascota de Booky Looky: un librito con carita.
// "feliz" saluda; "dormida" sale cuando algo está vacío.
import Image from "next/image";

export default function Booky({ estado = "feliz", tamano = 120, className = "" }) {
  return (
    <Image
      src={estado === "dormida" ? "/booky-dormida.svg" : "/booky.svg"}
      alt=""
      width={tamano}
      height={tamano}
      className={`booky ${className}`}
      aria-hidden="true"
    />
  );
}
