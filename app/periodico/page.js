// El periódico ahora se llama "Novedades": quien tenga el enlace viejo llega igual.
import { redirect } from "next/navigation";

export default function Periodico() {
  redirect("/novedades");
}
