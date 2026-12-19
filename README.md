# 📚 Booky Looky

**Booky Looky** es una comunidad lectora con un estilo acogedor, de colores pastel y con Booky, nuestra mascota.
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
│   ├── biblioteca/    ← Tu biblioteca: tu perfil y tus estanterías de libros
│   ├── perfil/        ← Crear o editar tu perfil (nombre, avatar, libro favorito)
│   ├── comunidad/     ← La lista de lectoras de Booky Looky
│   └── lectora/[id]/  ← El perfil público de una lectora…
│       └── libro/[lecturaId]/ ← …y la página de cada una de sus lecturas
├── components/        ← Piezas que se repiten en varias páginas (menú, estanterías)
├── app/clubes/        ← Los clubes de lectura (lista y página de cada club)
├── app/sala/          ← La sala de lectura en vivo (quién lee ahora mismo)
├── lib/supabase/      ← Las piezas para hablar con Supabase
├── lib/perfil.js      ← Los avatares y cómo leer un perfil
├── lib/lecturas.js    ← Los estados de un libro y cómo leer las lecturas
├── lib/tablero.js     ← Fondos, tipos de pin, partes de la reseña y reproductor de playlists
├── lib/bloques.js     ← Los tipos de bloque de "Mis notas" (tipo Notion)
├── lib/portadas.js   ← Buscar libros y portadas en Open Library
├── lib/clubes.js      ← Emojis de los clubes y "hace cuánto" de los comentarios
├── lib/mensajesAuth.js← Mensajes de error de las cuentas, en español
├── supabase/migrations/ ← Instrucciones (SQL) para crear tablas en la base de datos
├── proxy.js           ← El "portero" que revisa la sesión antes de cada página
├── public/            ← Imágenes y archivos que se ven tal cual
│   └── fondos/        ← Los 6 dibujos de fondo del visión board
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
  a Booky, el título "Lee acompañada" y el botón para entrar. Si quieres cambiar un texto, ¡es aquí!
- **`layout.js`**: el marco que envuelve todas las páginas. Aquí cargamos las
  letras, gratis de Google Fonts: **Fredoka** para los títulos (redondita y
  amigable) y **Nunito** para el texto, los botones y el menú. También el
  título de la pestaña del navegador y el pie de página.
- **`globals.css`**: la "ropa" de la web. Al final del archivo está la sección
  **🍬 Estilo acogedor**: fondo cálido, tarjetas blancas con sombrita "de
  caramelo", botones redonditos y títulos resaltados como con marcatextos.
  Arriba de esa sección está la **paleta de estrellitas**:

  | Color | Código | Para qué |
  | --- | --- | --- |
  | Rosa | `#FFB5D1` | Botón principal, Booky |
  | Menta | `#93DCCD` | Botón secundario |
  | Amarillo | `#FFEC8F` | Franja de "Ahora", cinta de Booky |
  | Naranja | `#FFC48A` | Etiqueta "Ahora" |
  | Durazno | `#FEC5BB` | Portadas |
  | Verdes | `#99D98C` `#B5E48C` `#D9ED92` | Portadas y detalles |
  | Azules | `#64B5F6` `#90CAF9` `#BBDEFB` | Portadas y detalles |
  | Lavanda | `#E7C6FF` | Portadas, Booky dormida |
  | Tinta | `#3f342e` | Texto |
  | Papel | `#fbf6ef` | Fondo de la página |

  Si cambias un color ahí, cambia en toda la web. Las portadas de color usan la
  misma paleta (`--lomo-1` … `--lomo-8`).
  Al final está el **🌙 Modo nocturno**: fondo negro, letra blanca y la paleta en
  colores **neón** (rosa `#FF3EA5`, menta `#1FF2C4`, amarillo `#FFF23A`, lavanda
  `#C77DFF`, celeste `#3FC8FF`…). Se activa con `<html data-tema="noche">`.
- **`novedades/page.js`**: **Novedades de Booky Looky**, la primera pantalla al
  entrar. Booky te saluda y te cuenta:
  - **Ahora**: cuántas personas están leyendo en la sala.
  - **📖 Empezaron a leer** y **✅ Terminaron**: lo último de toda la comunidad.
  - **🍓 Clubes nuevos**.
  - **🔗 Lecturas de internet**: artículos y reportajes (Substack, blogs, revistas…)
    que alguien recomienda, con un comentario de por qué le interesó.
- **`novedades/acciones.js`**: compartir y borrar lecturas de internet.
- **`periodico/page.js`**: el nombre viejo; quien entre ahí llega a Novedades.
- **`entrar/page.js`**: la página para entrar, con dos pestañas:
  - 🔐 **Contraseña**: entrar con correo y contraseña, **crear una cuenta nueva**
    o "¿Olvidaste tu contraseña?" (te llega un correo para crear otra).
  - ✨ **Enlace mágico**: escribes tu correo y te llega un enlace para entrar.
- **`perfil/contrasena/page.js`**: crear o cambiar tu contraseña (por ejemplo, si
  siempre entraste con enlace mágico, o al recuperarla).
- **`auth/confirmar/route.js`**: no es una página que se vea. Cuando la lectora
  pulsa el enlace de un correo (enlace mágico, confirmar cuenta o recuperar
  contraseña), llega aquí; comprobamos con Supabase que el enlace es bueno y la
  mandamos a su biblioteca (o a crear su contraseña nueva).
- **`biblioteca/page.js`**: "Mi biblioteca". Te saluda por tu nombre, tiene el
  formulario para **añadir libros** y tus estanterías: 📖 Leyendo ahora,
  ✅ Terminados y 🌱 Quiero leer. Si aún no tienes perfil, te invita a crearlo.
- **`biblioteca/acciones.js`**: añadir un libro, cambiarlo de estantería o quitarlo.
- **`sala/page.js`**: la **sala de lectura en vivo**. Eliges uno de tus libros de
  📖 Leyendo ahora, pulsas "Sentarme a leer ⏱️" y empieza tu **cronómetro**. Apareces
  al momento en la pantalla de las demás, cada una con su cronómetro. Si cierras la
  pestaña, **tu cronómetro sigue** (sale «🌙 pestaña cerrada») hasta que pulses
  "Terminar por hoy"; entonces te dice cuánto leíste. Una sesión olvidada más de
  12 horas deja de mostrarse. Abajo está el **📜 Registro de lectura**: quién leyó,
  qué libro, cuánto tiempo y a qué hora, agrupado por día (últimos 30 días), con
  pestañas «Todas» y «Solo yo». También está el **💬 Chat de la sala**, un chat
  grupal para comentar con quien esté leyendo a la vez (lo ven todas las lectoras).
  Y **🎶 Música para leer**: música tranquila para escuchar mientras lees.
- **`sala/acciones.js`**: empezar y terminar una sesión de lectura, y enviar o
  borrar mensajes del chat de la sala.
- **`clubes/page.js`**: todos los **clubes de lectura** y el formulario para crear
  uno (nombre, emoji, libro y descripción). Quien crea un club entra en él sola.
- **`clubes/[id]/page.js`**: la página de un club: el libro que están leyendo,
  las lectoras del club (👑 = la creadora), el botón **Unirme / Salirme** y los
  **comentarios**. Solo las miembros pueden comentar; la creadora puede borrar el club.
  Un club lee **varios libros**: las miembros proponen libros en **⏭️ Próximos libros**
  y, cuando terminan el actual, la creadora pulsa «📖 Empezar a leerlo» en el siguiente.
  El libro anterior pasa a **✅ Ya leímos**.
- **`clubes/acciones.js`**: crear un club, unirse, salirse, comentar y borrar; proponer,
  quitar y empezar libros del club.
- **`comunidad/page.js`**: todas las lectoras con perfil. Pulsa una para ver el suyo,
  o el botón 💌 para mandarle un **mensaje privado**.
- **`mensajes/page.js`**: tu **bandeja de mensajes privados**: una fila por
  conversación, con el último mensaje y un globito rosa con los que no has leído.
- **`mensajes/[id]/page.js`**: la **conversación 1 a 1** con una lectora. Tus
  mensajes dicen «✓ enviado» o «✓✓ leído». Aquí también puedes **🚫 Bloquear**:
  si bloqueas a alguien, ninguna de las dos puede escribirle a la otra.
- **`mensajes/acciones.js`**: enviar y borrar mensajes privados, bloquear y desbloquear.
- **`lectora/[id]/page.js`**: el **perfil público** de una lectora con sus estanterías.
  Los corchetes `[id]` significan "aquí va el id de la lectora": una sola página
  sirve para todas.
- **`lectora/[id]/libro/[lecturaId]/page.js`**: el **visión board** de una lectura:
  fondo temático con su dibujo (🌿 bosque, ☕ café lluvioso, 🌙 noche estrellada,
  🌸 jardín de fresas, 🌊 mar, 🕯️ biblioteca antigua; están en `public/fondos/`),
  la **reseña con estrellas y fotos**, playlist de Spotify o YouTube y
  **pines** de visión lectora (💡 idea, ❤️ frase, 😭 me hizo llorar, 🤔 pregunta,
  🔥 giro). Todas lo ven; solo la dueña lo decora.
- **`lectora/[id]/libro/[lecturaId]/acciones.js`**: guardar el tablero y la reseña,
  poner y quitar fotos, pegar y quitar pines.
- **`perfil/page.js`**: el formulario del perfil: nombre, avatar kawaii
  (🐱🐰🐻🦊🐸🐼🐧🦉) y libro favorito.
- **`perfil/acciones.js`**: lo que pasa al pulsar "Guardar mi perfil": comprueba
  los datos y los guarda en Supabase.

### 📁 `lib/supabase/`
Piezas que reutilizamos para conectarnos a Supabase:
- **`config.js`**: lee la dirección y la llave pública de Supabase.
- **`client.js`**: la conexión desde el **navegador**.
- **`server.js`**: la conexión desde el **servidor** (lee las cookies para saber quién eres).

### 📁 `components/`
Piezas reutilizables:
- **`MusicaParaLeer.js`**: la **🎶 Música para leer** de la sala. Botones con
  videos largos de música tranquila (lofi, piano, lluvia y jazz) o un enlace propio de YouTube o
  Spotify. Solo suena para ti y tu elección se guarda en tu dispositivo
  (`localStorage`). Las músicas sugeridas están al principio del archivo, en
  `MUSICA_SUGERIDA`: ahí se pueden cambiar o añadir otras.
- **`Booky.js`**: **Booky**, la mascota de Booky Looky: un librito con carita
  (`public/booky.svg`). Saluda en la página de inicio. Su versión dormida
  (`public/booky-dormida.svg`) aparece cuando una estantería o lista está vacía.
- **`EnlacesNav.js`**: los botones del menú, con la página en la que estás resaltada.
- **`Chat.js`**: el chat que usan tanto la sala como los mensajes privados. Los
  mensajes nuevos aparecen **al momento** (Supabase Realtime). **Enter** envía y
  **Mayúsculas + Enter** hace un salto de línea. Pasa el ratón por un mensaje tuyo
  para borrarlo (🗑️).
- **`Avatar.js`**: el avatar de una lectora: su imagen si subió una, o su emoji.
- **`SubirAvatar.js`**: el botón «Subir una imagen» del perfil. Recorta la imagen
  en un cuadrado pequeño y la guarda en **Supabase Storage**, en la carpeta de la lectora.
- **`ResenaConFotos.js`**: la reseña de un libro: **⭐ de 1 a 5 estrellas** y tres
  preguntas (✍️ ¿qué te pareció?, 🏞️ ¿cómo imaginas el ambiente?, 👥 ¿cómo imaginas
  a los personajes principales?), cada una con su texto y hasta 6 fotos tipo polaroid.
- **`SubirFotoLectura.js`**: el botón «📷 Subir foto» de la reseña. Achica la foto
  (para que pese poco) y la guarda en **Supabase Storage**, en la carpeta de la lectora.
- **`BotonTema.js`**: el botón 🌙/☀️ para pasar a **modo nocturno** y volver. Está en
  el menú y abajo de cada página; la web recuerda lo que elegiste en tu navegador.
- **`Estrellas.js`**: las estrellas de un libro (también salen bajo cada libro de la estantería).
- **`Logo.js`**: el **logo dibujado** de Booky Looky (usa `public/logo.svg`).
- **`Navegacion.js`**: el menú de arriba (logo, Mi biblioteca, Sala de lectura, Clubes,
  Comunidad, Mensajes). Junto a «Mensajes» sale un globito con los que no has leído.
- **`BuscadorLibro.js`**: los campos "Título" y "Autor/a" con buscador. Mientras
  escribes, enseña libros de **Open Library** (una biblioteca abierta y gratis) con
  su portada; si eliges uno, rellena el autor/a y guarda la portada.
- **`Notas.js`**: **"Mis notas"** del visión board, con bloques como en Notion:
  📝 texto, 🔠 título, • lista, ❝ cita, 💡 nota destacada y ➖ separador. La dueña
  puede editar (✏️), subir (↑), bajar (↓) o borrar (🗑️) cada bloque.
- **`Portada.js`**: dibuja la portada real de un libro, o el rectángulo de color si no tiene.
- **`RegistroLectura.js`**: el registro de la sala, con las fechas y horas en la
  zona horaria de tu dispositivo.
- **`SalaEnVivo.js`**: la parte "en vivo" de la sala: los cronómetros que avanzan
  cada segundo, **Supabase Realtime** (avisa al momento cuando alguien empieza o
  termina) y **Presence** (una "lista de asistencia" para saber quién tiene la sala
  abierta ahora mismo: el puntito verde).
- **`Estanteria.js`**: las estanterías de libros. En tu biblioteca muestra además
  los botones para cambiar el estado o quitar cada libro.

### 📁 `supabase/migrations/`
Archivos `.sql` con instrucciones para la base de datos: crean tablas y sus
**reglas de seguridad** (RLS). Por ejemplo, `..._perfiles.sql` crea la tabla de
perfiles y dice que cada lectora solo puede editar **su propio** perfil.
`..._lecturas.sql` crea la tabla de libros: todas las lectoras con sesión pueden
verlos (¡es una red social!), pero cada una solo añade, cambia o borra los suyos.
`..._vision_board.sql` añade fondo, playlist y reseña a cada lectura, y crea la
tabla de **pines** (solo puedes pegar pines en tus propias lecturas).
`..._sala_de_lectura.sql` no crea tablas: dice que solo las lectoras con sesión
pueden entrar a la sala en vivo y ver quién está leyendo.
`..._sesiones_lectura.sql` guarda las **sesiones de lectura** de la sala (cuándo
empezó y terminó cada una), para que el cronómetro siga aunque cierres la pestaña.
`..._clubes.sql` crea los **clubes**, sus **miembros** y sus **comentarios**: todas
los ven, pero solo las miembros comentan y solo la creadora borra su club.
`..._portadas.sql` añade la portada a los libros y a los clubes (solo acepta
portadas de Open Library).
`..._bloques.sql` crea la tabla de **bloques** de "Mis notas": todas los leen, pero
solo la dueña de la lectura los escribe.
`..._foto_avatar.sql` crea la carpeta **avatares** en Supabase Storage (pública para
ver, máximo 1 MB) y añade la imagen al perfil: cada lectora solo puede subir o
cambiar imágenes en **su** carpeta.
`..._libros_club.sql` crea la lista de **libros de cada club** (próximos y ya
leídos): las miembros proponen libros; solo la creadora pasa al siguiente.
`..._resena_estrellas_fotos.sql` añade a cada libro la **calificación** (1 a 5
estrellas) y las respuestas de **ambiente** y **personajes**, crea la carpeta de
fotos `fotos-lecturas` (máximo 2 MB por foto) y la lista de **fotos de cada reseña**.
Todas las lectoras con sesión ven las fotos; cada una solo sube y borra las suyas.
`..._periodico.sql` guarda **cuándo cambió de estado** cada libro (cuándo empezaste
o terminaste de leerlo; lo pone la base de datos sola) y crea las **lecturas de
internet** que se comparten en Novedades.
`..._chat_sala.sql` crea el **chat de la sala**: todas las lectoras con sesión lo
leen, y cada una solo escribe y borra sus propios mensajes.
`..._mensajes_privados.sql` crea los **mensajes privados** y los **bloqueos**: solo
las dos lectoras de una conversación pueden leerla, y nadie puede escribirle a
quien la bloqueó.

> 💡 Si después de ejecutar un SQL que agrega columnas o tablas algo no se guarda,
> ejecuta `notify pgrst, 'reload schema';` en el SQL Editor: le pide a Supabase que
> vuelva a leer la estructura de las tablas.
Se ejecutan una sola vez, **en orden**, en Supabase → **SQL Editor** (ver abajo).

### 📄 `proxy.js`
El "portero" de la web: se ejecuta antes de cada página. Renueva la sesión
de la lectora para que no se cierre sola y no deja pasar a las páginas privadas
(biblioteca, perfil, sala, clubes, comunidad, mensajes…) a quien no haya entrado.

### 📁 `public/`
Aquí van las imágenes que se ven tal cual. Un archivo `public/gatito.png` se
puede usar en la web como `/gatito.png`.
- **`logo.svg`**: tu logo «Booky Looky» en letra cursiva con los libritos abiertos,
  en café chocolate. Es un dibujo **SVG** (hecho de líneas, no de puntitos), así se
  ve nítido en cualquier tamaño. Para cambiar su color, busca `fill="#5b3a29"` dentro
  del archivo.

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
2. ~~Guardar libros y verlos en perfiles públicos (red social de libros).~~ ✅
3. ~~Visión board de cada lectura: fondo temático, pines (💡❤️😭🤔🔥) y playlist.~~ ✅
4. ~~Sala de lectura: quién está leyendo ahora mismo.~~ ✅
5. ~~Clubes de lectura y comentarios.~~ ✅
6. ~~Portadas reales de los libros.~~ ✅
7. ~~Notas tipo Notion en el visión board.~~ ✅
8. ~~Avatar con imagen (personajes o dibujos).~~ ✅
9. ~~Reseña con estrellas, fotos y preguntas sobre el ambiente y los personajes.~~ ✅
10. ~~Modo nocturno con colores neón.~~ ✅
