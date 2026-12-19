// El "marco" de toda la web: todo lo que pongas aquí aparece en todas las páginas.
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";
import BotonTema from "@/components/BotonTema";

// Letra redondita y amigable para los títulos
const fredoka = Fredoka({
  subsets: ["latin"],
  weight: ["500", "600"],
  variable: "--fuente-titulos",
});

// Letra suave y fácil de leer para el texto, los botones y el menú
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--fuente-texto",
});

// Lo que se ve en la pestaña del navegador y en Google
export const metadata = {
  title: "Booky Looky · Lee acompañada",
  description: "Una comunidad lectora acogedora para leer en compañía.",
};

// Pone el modo nocturno ANTES de pintar la página (si lo elegiste), para que
// no se vea un destello blanco al entrar.
const MODO_GUARDADO = `try{if(localStorage.getItem("booky-looky-tema")==="noche")document.documentElement.dataset.tema="noche"}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${fredoka.variable} ${nunito.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MODO_GUARDADO }} />
      </head>
      <body>
        {children}
        <footer className="pie-kawaii">
          <BotonTema />
          <p>
            Hecho con <span aria-label="café">☕</span> entre libros · Booky Looky
          </p>
        </footer>
      </body>
    </html>
  );
}
