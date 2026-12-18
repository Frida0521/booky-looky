# 📚 Booky Looky

**Booky Looky** es una comunidad lectora acogedora, con estilo kawaii de librería.
Aquí vas a poder leer, comentar y compartir libros en compañía.

Ya tiene una página de inicio con el logo, el título "Lee acompañada" y un botón
rosa "Sentarme a leer". El botón lleva a una página para **entrar con un enlace
mágico**: escribes tu correo, te llega un enlace y, al pulsarlo, entras a tu rincón
de lectura. Sin contraseñas.

🌍 La web publicada: **https://booky-looky.vercel.app**

---

## 🧰 ¿Con qué está hecho?

| Herramienta | ¿Para qué sirve? |
| --- | --- |
| **Next.js** | El "motor" de la web. Convierte nuestros archivos en páginas que se ven en el navegador. |
| **React** | La forma de escribir las piezas de cada página (títulos, botones…). Viene con Next.js. |
| **Supabase** | Guarda las cuentas de las lectoras (y más adelante, libros y comentarios). |
| **Vercel** | Publica la web en internet. Cada cambio que llega a `main` se publica solo. |

---

## 🗂️ ¿Qué es cada carpeta y archivo?

```
booky-looky/
├── app/               ← Las páginas de la web
│   ├── layout.js      ← El "marco" común a todas las páginas
│   ├── page.js        ← La página de inicio
│   ├── globals.css    ← Los colores y estilos de toda la web
│   ├── entrar/        ← Página para entrar con tu correo (/entrar)
│   ├── auth/confirmar/← Adonde llega el enlace mágico del correo
│   ├── biblioteca/    ← El rincón de cada lectora (solo con sesión iniciada)
│   └── perfil/        ← Crear o editar tu perfil (nombre, avatar, libro favorito)
├── lib/supabase/      ← Las piezas para hablar con Supabase
├── lib/perfil.js      ← Los avatares y cómo leer un perfil
├── supabase/migrations/ ← Instrucciones (SQL) para crear tablas en la base de datos
├── proxy.js           ← El "portero" que revisa la sesión antes de cada página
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
- **`entrar/page.js`**: el formulario donde la lectora escribe su correo.
  Supabase le manda un correo con un enlace mágico.
- **`auth/confirmar/route.js`**: no es una página que se vea. Cuando la lectora
  pulsa el enlace del correo, llega aquí; comprobamos con Supabase que el enlace
  es bueno y la mandamos a su biblioteca.
- **`biblioteca/page.js`**: el rincón de la lectora. La saluda por su nombre y
  avatar (o la invita a crear su perfil). Si alguien intenta entrar sin haber
  iniciado sesión, lo mandamos a `/entrar`. Tiene un botón para "levantarse"
  (cerrar sesión).
- **`perfil/page.js`**: el formulario del perfil: nombre, avatar kawaii
  (🐱🐰🐻🦊🐸🐼🐧🦉) y libro favorito.
- **`perfil/acciones.js`**: lo que pasa al pulsar "Guardar mi perfil": comprueba
  los datos y los guarda en Supabase.

### 📁 `lib/supabase/`
Piezas que reutilizamos para conectarnos a Supabase:
- **`config.js`**: lee la dirección y la llave pública de Supabase.
- **`client.js`**: la conexión desde el **navegador**.
- **`server.js`**: la conexión desde el **servidor** (lee las cookies para saber quién eres).

### 📁 `supabase/migrations/`
Archivos `.sql` con instrucciones para la base de datos: crean tablas y sus
**reglas de seguridad** (RLS). Por ejemplo, `..._perfiles.sql` crea la tabla de
perfiles y dice que cada lectora solo puede editar **su propio** perfil.
Se ejecutan una sola vez, en Supabase → **SQL Editor** (ver abajo).

### 📄 `proxy.js`
El "portero" de la web: se ejecuta antes de cada página. Renueva la sesión
de la lectora para que no se cierre sola y no deja pasar a `/biblioteca` a quien
no haya entrado.

### 📁 `public/`
Aquí irán las imágenes (por ejemplo, un logo dibujado o ilustraciones).
Un archivo `public/gatito.png` se podrá usar en la web como `/gatito.png`.
Ahora solo tiene `.gitkeep`, un archivo vacío para que la carpeta no desaparezca.

### 📄 `package.json`
La ficha del proyecto: su nombre, las herramientas que usa (en "dependencies")
y los **comandos** que puedes ejecutar (en "scripts").

### 📄 `.env.example`
Una plantilla con los datos de Supabase que necesita la web **en tu ordenador**.
Cópiala como `.env.local` y rellénala (ver "Conectar Supabase en tu ordenador", abajo).
El archivo `.env.local` **nunca se sube a GitHub**.
En Vercel no hace falta: allí los datos ya están guardados.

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

## 🔐 Conectar Supabase en tu ordenador

Para que "Enviarme el enlace" funcione con `npm run dev`:

1. Entra en [supabase.com/dashboard](https://supabase.com/dashboard), abre el proyecto
   **booky-looky** y pulsa **Connect** (o ve a Project Settings → API Keys).
2. En la carpeta del proyecto, haz una copia de `.env.example` y llámala `.env.local`.
3. Pega ahí la **Project URL** y la **Publishable key** (la que empieza por `sb_publishable_`).
   ⚠️ Nunca pongas la *secret key* ni la *service_role*: esas no se usan en la web.
4. Apaga la web (`Ctrl + C`) y vuelve a encenderla con `npm run dev`.

**Ajuste necesario en Supabase** (una sola vez): en **Authentication → URL Configuration**
- **Site URL**: `https://booky-looky.vercel.app`
- **Redirect URLs**: añade `https://booky-looky.vercel.app/**` y `http://localhost:3000/**`

Sin esto, el enlace del correo no sabría a qué web volver.

**Crear las tablas** (una sola vez por cada archivo de `supabase/migrations/`):
1. En Supabase, abre **SQL Editor** (menú de la izquierda).
2. Copia todo el contenido del archivo `.sql` y pégalo.
3. Pulsa **Run**. Debería decir "Success".

> 💡 Supabase gratis solo envía unos pocos correos por hora. Si no llega el enlace,
> espera un rato y vuelve a intentarlo.

---

## 🌱 Próximos pasos

1. ~~Crear el perfil de cada lectora (nombre, avatar, libro favorito).~~ ✅
2. Guardar libros en la base de datos y mostrarlos en la biblioteca.
3. Clubes de lectura y comentarios.
