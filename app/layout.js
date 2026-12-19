// El "marco" de toda la web: todo lo que pongas aquí aparece en todas las páginas.
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

// Letra redondeada para títulos y el logo
const fredoka = Fredoka({
  subsets: ["latin"],
  variable: "--fuente-titulos",
});

// Letra suave y fácil de leer para el texto normal
const nunito = Nunito({
  subsets: ["latin"],
  variable: "--fuente-texto",
});

// Lo que se ve en la pestaña del navegador y en Google
export const metadata = {
  title: "Booky Looky · Lee acompañada",
  description: "Una comunidad lectora acogedora para leer en compañía.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${fredoka.variable} ${nunito.variable}`}>
      <body>
        {children}
        <footer className="pie-kawaii">
          <span aria-hidden="true">📚</span> Hecho con <span aria-label="amor">💕</span> entre
          libros · Booky Looky
        </footer>
      </body>
    </html>
  );
}
