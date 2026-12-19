// El "marco" de toda la web: todo lo que pongas aquí aparece en todas las páginas.
import { Fredoka, Nunito } from "next/font/google";
import "./globals.css";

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

export default function RootLayout({ children }) {
  return (
    <html lang="es" className={`${fredoka.variable} ${nunito.variable}`}>
      <body>
        {children}
        <footer className="pie-kawaii">
          Hecho con <span aria-label="café">☕</span> entre libros · Booky Looky
        </footer>
      </body>
    </html>
  );
}
