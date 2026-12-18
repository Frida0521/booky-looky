// El logo dibujado de Booky Looky (el archivo está en public/logo.svg).
import Image from "next/image";

export default function Logo({ grande = false, prioridad = false }) {
  return (
    <Image
      src="/logo.svg"
      alt="Booky Looky"
      width={2107}
      height={470}
      priority={prioridad}
      className={grande ? "logo-imagen logo-grande" : "logo-imagen"}
    />
  );
}
