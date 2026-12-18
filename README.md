# 📚 Booky Looky

**Booky Looky** es una comunidad lectora acogedora, con estilo kawaii de librería.
Aquí vas a poder leer, comentar y compartir libros en compañía.

Por ahora es solo la **base del proyecto**: una página de inicio con el logo,
el título "Lee acompañada" y un botón rosa "Sentarme a leer" (que todavía no hace nada).

---

## 🧰 ¿Con qué está hecho?

| Herramienta | ¿Para qué sirve? |
| --- | --- |
| **Next.js** | El "motor" de la web. Convierte nuestros archivos en páginas que se ven en el navegador. |
| **React** | La forma de escribir las piezas de cada página (títulos, botones…). Viene con Next.js. |
| **Supabase** *(más adelante)* | Guardará las cuentas de usuaria y la base de datos (libros, comentarios…). |
| **Vercel** *(más adelante)* | El lugar donde publicaremos la web para que cualquiera la vea en internet. |

---

## 🗂️ ¿Qué es cada carpeta y archivo?

```
booky-looky/
├── app/               ← Las páginas de la web
│   ├── layout.js      ← El "marco" común a todas las páginas
│   ├── page.js        ← La página de inicio
│   └── globals.css    ← Los colores y estilos de toda la web
├── public/            ← Imágenes y archivos que se ven tal cual
├── .env.example       ← Plantilla para las claves secretas (Supabase)
├── .gitignore         ← Lista de cosas que NO se suben a GitHub
├── eslint.config.mjs  ← Revisor que avisa de errores en el código
├── jsconfig.json      ← Pequeño ajuste para escribir rutas más cortas
├── next.config.mjs    ← Ajustes de Next.js (de momento, vacío)
├── package.json       ← La "ficha" del proyecto y sus comandos
├── package-lock.json  ← Lista exacta de versiones instaladas (no se toca a mano)
└── README.md          ← Este archivo 🙂
```

### 📁 `app/` — las páginas
En Next.js, **cada carpeta dentro de `app/` es una página** de la web.
Si un día creamos `app/libros/page.js`, existirá la dirección `/libros`.

- **`page.js`**: la página de inicio (la dirección `/`). Aquí están el logo,
  el título "Lee acompañada" y el botón rosa. Si quieres cambiar un texto, ¡es aquí!
- **`layout.js`**: el marco que envuelve todas las páginas. Aquí cargamos las
  letras redondeadas (**Fredoka** para títulos y **Nunito** para el texto) y
  el título que aparece en la pestaña del navegador.
- **`globals.css`**: la "ropa" de la web. Arriba del todo está la **paleta de colores**:

  | Nombre | Color |
  | --- | --- |
  | Café chocolate | `#5b3a29` |
  | Crema | `#fff6ea` |
  | Rosa fresa | `#ff8fab` |
  | Amarillo mantequilla | `#ffd98a` |
  | Verde salvia | `#9cc5a1` |

  Si cambias un color ahí, cambia en toda la web.

### 📁 `public/`
Aquí irán las imágenes (por ejemplo, un logo dibujado o ilustraciones).
Un archivo `public/gatito.png` se podrá usar en la web como `/gatito.png`.
Ahora solo tiene `.gitkeep`, un archivo vacío para que la carpeta no desaparezca.

### 📄 `package.json`
La ficha del proyecto: su nombre, las herramientas que usa (en "dependencies")
y los **comandos** que puedes ejecutar (en "scripts").

### 📄 `.env.example`
Una plantilla para las **claves secretas** que nos dará Supabase.
Cuando llegue el momento, la copiarás como `.env.local` y pondrás ahí las claves.
El archivo `.env.local` **nunca se sube a GitHub**, para que nadie vea tus secretos.

### 📄 `.gitignore`
Le dice a Git qué cosas no guardar: la carpeta `node_modules/` (las herramientas
descargadas, que pesan mucho), la carpeta `.next/` (que Next.js crea solo) y los secretos.

### 📄 `eslint.config.mjs`, `jsconfig.json`, `next.config.mjs`
Archivos de ajustes. Por ahora no hace falta tocarlos.

---

## ▶️ Cómo ver la web en tu ordenador

Necesitas tener instalado **Node.js** (versión 20 o más nueva): descárgalo en
[nodejs.org](https://nodejs.org) (elige la versión "LTS").

1. Abre una terminal dentro de la carpeta del proyecto.
2. Instala las herramientas (solo la primera vez, o cuando cambie `package.json`):
   ```bash
   npm install
   ```
3. Enciende la web:
   ```bash
   npm run dev
   ```
4. Abre en el navegador: **http://localhost:3000**
5. Para apagarla, vuelve a la terminal y pulsa `Ctrl + C`.

Mientras está encendida, si cambias y guardas un archivo, la página se actualiza sola. ✨

### Otros comandos útiles

| Comando | ¿Qué hace? |
| --- | --- |
| `npm run dev` | Enciende la web en modo "taller" para trabajar en ella. |
| `npm run build` | Prepara la versión final, como la que se publicará. Sirve para comprobar que no hay errores. |
| `npm run start` | Enciende la versión final (después de `build`). |
| `npm run lint` | Revisa el código y avisa de posibles errores. |

---

## 🌱 Próximos pasos

1. Conectar **Supabase** para crear cuentas y guardar datos.
2. Hacer que el botón "Sentarme a leer" lleve a iniciar sesión.
3. Publicar la web en **Vercel**.
