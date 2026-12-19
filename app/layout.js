// El "marco" de toda la web: todo lo que pongas aquí aparece en todas las páginas.
import { Cormorant_Garamond, Raleway } from "next/font/google";
import "./globals.css";

// Letra elegante de libro clásico para los títulos
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--fuente-titulos",
});

// Letra limpia y fácil de leer para el texto, los botones y el menú
const raleway = Raleway({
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
    <html lang="es" className={`${cormorant.variable} ${raleway.variable}`}>
      <body>
        {children}
        <footer className="pie-kawaii">
          Hecho con <span aria-label="café">☕</span> entre libros · Booky Looky
        </footer>
      </body>
    </html>
  );
}
