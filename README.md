<p align="center">
  <img src="assets/images/icon.png" alt="Logo S-CUP" width="160" />
</p>

<h1 align="center">S-CUP · Sofa Cup</h1>

<p align="center">
  Organiza torneos de fútbol entre amigos —en el sillón, con el videojuego o en la cancha—:
  tabla de posiciones, fixture, "el que gana sigue", eliminatoria y estadísticas, sin internet y sin cuentas.
  En español e inglés.
</p>

<p align="center">
  <img alt="Expo SDK 58" src="https://img.shields.io/badge/Expo-SDK%2058-000?logo=expo" />
  <img alt="React Native 0.88" src="https://img.shields.io/badge/React%20Native-0.88-61dafb?logo=react" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178c6?logo=typescript" />
  <img alt="Plataformas" src="https://img.shields.io/badge/plataformas-Android%20%7C%20iOS%20%7C%20Web-c6ff3d" />
  <img alt="Idiomas" src="https://img.shields.io/badge/idiomas-ES%20%7C%20EN-ff2e97" />
</p>

---

## Índice

- [¿Qué es?](#qué-es)
- [Funciones](#funciones)
- [Cómo se usa](#cómo-se-usa)
- [Reglas de la tabla](#reglas-de-la-tabla)
- [Instalación para desarrollo](#instalación-para-desarrollo)
- [Generar la app (APK)](#generar-la-app-apk)
- [Publicar en la web (Cloudflare Pages)](#publicar-en-la-web-cloudflare-pages)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Arquitectura](#arquitectura)
- [Personalización](#personalización)
- [Datos y respaldos](#datos-y-respaldos)
- [Comandos útiles](#comandos-útiles)
- [Problemas conocidos](#problemas-conocidos)

---

## ¿Qué es?

**Sofa Cup** es una app para llevar torneos caseros de fútbol. Agregas a los jugadores (y, si
quieres, el club con el que juega cada uno), anotas los marcadores y la app calcula sola la
tabla, arma el calendario y lleva las llaves de la eliminatoria hasta el campeón.

Todo se guarda **en el propio dispositivo**: no necesita internet, no hay registro y no se
envía ningún dato a ningún servidor.

Tiene **tres estilos visuales**, que se cambian desde el menú del engranaje:

| Estilo      | Cómo se ve |
|-------------|------------|
| **Estadio** | Menú de videojuego de fútbol: azul noche, lima eléctrico, cian y magenta, **Saira Condensed** en cursiva y esquinas "cortadas". |
| **Oscuro**  | Fondo casi negro violáceo con acentos azul y verde, tipografía **Outfit** y esquinas redondeadas. |
| **Claro**   | Fondo lila suave con colores más profundos para leer bien, tipografía **Outfit**. |

Está en **español e inglés**: por defecto usa el idioma del teléfono (o del navegador) y se
puede cambiar a mano desde el mismo menú.

## Funciones

### 🏟️ Liga (tabla de posiciones)
- Muestra a todos los jugadores con su club (por ejemplo, "Juan — Real Madrid").
- Tabla con **PJ, PG, PE, PP, GF, GC, DG y PTS**, ordenada automáticamente.
- Columna **ÚLT. 5** junto a los puntos: los últimos 5 resultados de cada uno (G/E/P), del más
  antiguo al más reciente.
- Tabla **compacta**: cabe en el ancho de casi cualquier teléfono; la columna del equipo se
  estira en pantallas anchas y solo en pantallas muy angostas hay que deslizar de lado.
- Colores de zona: **oro** para el líder, **cian** para los puestos 2 a 4 y **magenta** para el último.
- La tabla es de **solo lectura**: se llena únicamente con los partidos, así nadie puede "arreglar" los puntos a mano.
- **Agregar partido**: eliges local y visita, escribes el marcador y se suma a la tabla.
- Historial de partidos anotados a mano, con opción de **deshacer** cualquiera (se resta de la tabla).

### 👥 Jugadores
- Pantalla (se abre desde el menú del engranaje) para **agregar** jugadores o equipos, con su club opcional.
- Es el **único lugar** donde se cambian sus datos: toca el nombre o el club para editarlo.
- Cada tarjeta muestra el puesto, puntos y récord (G/E/P) del jugador.
- **Eliminar** a un jugador pide confirmación; sus partidos ya jugados siguen contando para los rivales.
- No se permiten nombres vacíos ni repetidos.

### 📅 Fixture (todos contra todos)
- Genera el calendario completo con el **método del círculo**: en cada fecha todos juegan una vez.
- Formato **solo ida** o **ida y vuelta** (con la localía invertida en la vuelta).
- Con un número impar de jugadores, en cada fecha **uno descansa** y la app lo indica.
- Opción de **empezar la tabla de cero** al generar el fixture.
- Muestra siempre el **próximo partido** con un marcador grande para anotar el resultado.
- Puedes **adelantar** cualquier partido (▶) o **deshacer** un resultado (×).
- Barra de progreso y, al terminar, el anuncio del **campeón de la liga**.

### 👑 El que gana sigue
- Tercer formato de la pestaña *Fixture*. Los jugadores se ordenan al azar en una **fila**.
- Juegan los dos primeros: el **ganador se queda en cancha** y el que pierde va al **final de la fila**.
- Si empatan, se definen por **penales en el mismo partido**: el que gana los penales se queda y
  se lleva los **3 puntos** (los goles quedan como terminó el partido).
- Muestra quién espera y en qué orden, cuántas victorias seguidas lleva el que está en cancha y
  el **récord** de la partida.
- **Deshacer último partido** devuelve la tabla y la fila a como estaban (se puede repetir).
- No tiene final: se juega hasta que ustedes decidan parar. Los jugadores que agregues después
  entran al final de la fila.
- Empezar este modo reemplaza al fixture todos contra todos, y al revés (la app pide confirmación).

### 🏆 Eliminatoria (llaves)
- Formatos: **final directa (2)**, **cuadrangular (4)**, **cuartos (8)** y **octavos (16)**.
  Solo se ofrecen los que alcanzan con los jugadores que hay.
- Cruces **según la tabla** (1° contra el último, siembra clásica) o por **sorteo**.
- Si un cruce termina empatado aparece la **tanda de penales**.
- Los ganadores **avanzan solos** a la siguiente ronda hasta coronar al **campeón**.
- Si corriges un resultado, las rondas siguientes se recalculan.

### 📊 Estadísticas
Se calculan con todos los partidos registrados (fixture, el que gana sigue, anotados a mano y
eliminatoria). Tiene tres vistas:

- **Ranking**: destacados (más goleador, mejor defensa, mejor racha, mayor invicto y mejor valla
  invicta; solo aparecen si alguien los tiene) y una tabla con PJ, G-E-P, % de victorias, goles
  por partido, goles recibidos por partido, invicto actual, valla invicta actual y últimos 5 resultados.
- **Jugador**: la ficha de uno, con sus números, racha actual y mejor racha, **invicto** y
  **valla invicta** (actual y mejor), mayor goleada, peor derrota, su "cliente favorito", "su papá" y su **historial de
  partidos** (de 10 en 10, con *Ver más* para no cargar todo de una).
- **Uno vs uno**: victorias de cada uno, empates, barra de dominio, goles, promedios, mayor
  goleada e historial entre los dos.

> **Invicto** = partidos **seguidos** sin perder (los empates cuentan); una derrota lo corta y
> se habla de invicto desde 2 partidos al hilo. **Valla invicta** = partidos **seguidos** sin
> recibir goles (el 0-0 cuenta); un gol recibido la corta.

### 🚀 Pantalla de inicio
- Aparece **cada vez que abres la app**, después del logo.
- **Crear torneo**: escribes el nombre (ej. "Copa Psicola") y entras directo a él.
- **Continuar torneo**: abre *Mis torneos* para elegir con cuál seguir.
- **La primera vez** no hay ninguna tabla creada de antemano: la app te da la bienvenida y te
  pide el nombre de tu torneo (el teclado se abre solo).

### 📚 Varios torneos
- Guarda **todos los torneos que quieras** a la vez (ej. "Copa Psicola", "Liga Fin de Semana").
- **Mis torneos** (en el menú del engranaje): cambia de torneo, crea uno nuevo, renómbralo o elimínalo.
- Cada torneo tiene sus propios jugadores, tabla, fixture y llaves.

### 💾 Extras
- **Menú del engranaje** (abajo a la derecha): estilo visual (Estadio, Claro u Oscuro), idioma,
  Respaldo, Mis torneos, Jugadores y Privacidad (abre la política de privacidad). El estilo y el idioma elegidos se recuerdan.
- **Dos idiomas: español e inglés.** *Auto* (por defecto) usa español si el dispositivo está en
  español y, si no, inglés; también se puede fijar *Español* o *English*. Se traduce toda la
  interfaz: textos, avisos, nombres de rondas, columnas de las tablas (PJ/PG/PE/PP → P/W/D/L)
  y etiquetas para lectores de pantalla. Los decimales usan coma en español (1,5) y punto en
  inglés (1.5). En Android 13+ e iOS el idioma de la app también se elige desde los ajustes del sistema.
- **Pantalla de carga** animada con el logo S-CUP.
- **Fondo con balones de fútbol** tenues (5 diseños distintos) en la carga y en toda la app;
  quedan fijos al hacer scroll.
- **Exportar e importar respaldos** en JSON, con mensajes claros si un archivo no sirve.
- Íconos vectoriales (Ionicons) en toda la interfaz.
- La app recuerda en qué pestaña quedaste.
- **Sin datos personales**: no hay cuentas, publicidad ni analíticas, y no se conecta a internet.
- Pensada para el celular, pero funciona también en tablet y en el navegador.
- Accesible: etiquetas para lectores de pantalla y respeto a la opción "Reducir movimiento".

## Cómo se usa

1. Al abrir la app, escribe el nombre del torneo y toca **Crear torneo** (o **Continuar torneo**
   para elegir uno guardado).
2. Abre el menú del **engranaje** → **Jugadores**, agrega a cada jugador (nombre y club
   opcional) y toca **+ Agregar**.
3. Elige cómo jugar:
   - **Partidos sueltos**: en la pestaña *Liga*, usa "Agregar partido".
   - **Torneo completo**: en *Fixture*, elige *Solo ida* o *Ida y vuelta* y toca **Generar
     fixture**. La app te dice quién juega; anota el marcador y toca **Guardar resultado**.
   - **El que gana sigue**: en *Fixture*, elige *El que gana sigue* y toca **Empezar a jugar**.
4. Cuando quieras una fase final, ve a *Eliminatoria*, elige el formato y toca
   **Generar llaves**. Entran los mejores de la tabla.
5. Escribe los goles de cada cruce y la app hace avanzar a los ganadores.
6. Mira quién manda en la pestaña *Estadísticas*.

> 💡 El nombre del torneo se edita en la pantalla *Jugadores* (arriba, en grande): tócalo y escribe.
> Para corregir un resultado, deshaz el partido y vuelve a anotarlo: la tabla no se edita a mano.

## Reglas de la tabla

| Resultado | Puntos |
|-----------|--------|
| Victoria  | 3      |
| Empate    | 1      |
| Derrota   | 0      |
| Victoria por penales (*el que gana sigue*) | 3 al ganador, 0 al perdedor |

En la *Eliminatoria* los penales solo deciden quién avanza (los cruces no suman a la tabla).

**Orden de la tabla** (si hay empate se pasa al siguiente criterio):

1. Puntos
2. Diferencia de goles
3. Goles a favor
4. Orden alfabético

## Instalación para desarrollo

**Requisitos:** [Node.js](https://nodejs.org) 20 o superior y la app
[Expo Go](https://expo.dev/go) en tu celular (o un emulador).

```bash
# 1. Clonar el repositorio
git clone https://github.com/cooper8k/Sofa-cup.git
cd Sofa-cup

# 2. Instalar dependencias
npm install

# 3. Iniciar el servidor de desarrollo
npx expo start
```

Luego:

- **Celular:** escanea el código QR con Expo Go (Android) o con la cámara (iOS).
- **Navegador:** presiona `w` en la terminal.
- **Emulador:** presiona `a` (Android) o `i` (iOS, solo en Mac).

> Para agregar librerías usa siempre `npx expo install <paquete>` (no `npm install`), así se
> instala la versión compatible con el SDK de Expo.

## Generar la app (APK)

La app se compila en la nube con **EAS Build** (gratis para Android, no hace falta Android Studio).
El archivo [`eas.json`](eas.json) ya trae el perfil `preview` configurado para generar un APK
instalable.

```bash
# 1. Iniciar sesión con tu cuenta de Expo (créala gratis en https://expo.dev/signup)
npx eas-cli@latest login

# 2. Generar el APK
npx eas-cli@latest build --platform android --profile preview
```

La primera vez te pedirá:

- **Crear el proyecto en EAS** → sí (agrega `extra.eas.projectId` en `app.json`; súbelo al repo).
- **Generar un keystore** (la firma de la app) → sí; EAS lo guarda por ti. No lo pierdas: sin él
  no se pueden publicar actualizaciones en Google Play.

El identificador de la app ya está definido en `app.json`: `com.cooper8k.sofacup` (Android e
iOS). Una vez publicada en una tienda **no se puede cambiar**.

Al terminar (10 a 20 minutos) verás un **link y un QR**: ábrelo en el celular, descarga el `.apk`
e instálalo (Android pedirá permiso para "instalar apps de origen desconocido").

| Perfil       | Genera | Para qué                                |
|--------------|--------|-----------------------------------------|
| `preview`    | `.apk` | Instalar directo en celulares Android   |
| `production` | `.aab` | Subir a Google Play                     |

> **iPhone:** para instalarla en un iPhone real o publicarla en la App Store se necesita una
> membresía de Apple Developer.

### Publicar en las tiendas

```bash
# Google Play: genera el .aab firmado y súbelo
npx eas-cli@latest build --platform android --profile production
npx eas-cli@latest submit --platform android   # o súbelo a mano en Play Console

# App Store (requiere Apple Developer)
npx eas-cli@latest build --platform ios --profile production
npx eas-cli@latest submit --platform ios
```

`production` sube el número de versión interno solo (`autoIncrement`). Para una versión nueva
visible al usuario, cambia `version` en `app.json` (p. ej. `1.0.0` → `1.1.0`).

Las tiendas piden una **política de privacidad** con URL pública: usa la de la versión web,
`https://<tu-sitio>.pages.dev/privacidad` (ver abajo). Es el mismo enlace que abre la opción
*Privacidad* del menú: está en [`src/enlaces.ts`](src/enlaces.ts), cámbialo si tu sitio tiene otro nombre.

## Publicar en la web (Cloudflare Pages)

La app también funciona en el navegador. `npm run build:web` (= `expo export -p web`) genera
la carpeta `dist/` con un sitio estático de una sola página.

**Opción A: conectar el repositorio de GitHub** (se republica sola en cada push)

En Cloudflare → *Workers & Pages* → *Create* → *Pages* → *Connect to Git*, y configura:

| Campo                  | Valor               |
|------------------------|---------------------|
| Framework preset       | None                |
| Build command          | `npm run build:web` |
| Build output directory | `dist`              |
| Variable de entorno    | `NODE_VERSION` = `22` (o superior) |

**Opción B: subir desde tu PC**

```bash
npm run build:web
npx wrangler pages deploy dist --project-name sofa-cup
```

Notas:

- No hace falta configurar redirecciones: si Cloudflare no encuentra un archivo, sirve
  `index.html` y Expo Router abre la pantalla correcta (`/fixture`, `/torneos`...). **No
  agregues un `404.html`** en `public/`, porque desactiva ese comportamiento.
- Todo lo que está en [`public/`](public/) se copia tal cual al sitio. Ahí está la política de
  privacidad (español e inglés): queda en `/privacidad`.
- En la web los torneos se guardan en el `localStorage` del navegador: son distintos de los
  del celular. Para pasarlos de uno a otro, usa *Exportar / Importar respaldo*.

## Estructura del proyecto

```
Sofa-cup/
├── src/
│   ├── app/                         ← Pantallas (Expo Router: cada archivo es una ruta)
│   │   ├── _layout.tsx              fuentes, splash, estado global, carga e inicio
│   │   ├── jugadores.tsx            pantalla Jugadores (agregar y editar)
│   │   ├── resultados.tsx           modal "Resultados" (?modo=fixture | manual)
│   │   ├── torneos.tsx              modal "Mis torneos" (cambiar, crear, renombrar, eliminar)
│   │   ├── respaldo.tsx             modal "Respaldo" (exportar, importar, vaciar)
│   │   └── (tabs)/
│   │       ├── _layout.tsx          barra inferior: Liga · Fixture · Eliminatoria · Estadísticas
│   │       ├── index.tsx            pestaña Liga
│   │       ├── fixture.tsx          pestaña Fixture (todos contra todos o el que gana sigue)
│   │       ├── eliminatoria.tsx     pestaña Eliminatoria
│   │       └── estadisticas.tsx     pestaña Estadísticas
│   │
│   ├── torneo/                      ← Lógica del torneo (TypeScript puro, sin interfaz)
│   │   ├── tipos.ts                 forma de los datos (Torneo, Equipo, Partido…)
│   │   ├── tabla.ts                 orden de la tabla, sumar y deshacer partidos, penales
│   │   ├── fixture.ts               round robin, próximo partido
│   │   ├── rey.ts                   "el que gana sigue": fila, racha, récord, deshacer
│   │   ├── eliminatoria.ts          llaves, ganador, penales, siembra
│   │   ├── estadisticas.ts          ranking, ficha del jugador, invicto, uno vs uno
│   │   ├── __pruebas__/             pruebas automáticas (Jest) de toda la lógica
│   │   ├── limpiar.ts               valida datos guardados e importados
│   │   ├── almacenamiento.ts        guardar y cargar la biblioteca de torneos
│   │   ├── activar-almacenamiento*.ts  localStorage nativo (expo-sqlite) / web
│   │   ├── respaldo-archivo*.ts     exportar/importar respaldos como archivo (nativo / web)
│   │   ├── utilidades.ts            ids, números, formatos
│   │   └── TorneoContext.tsx        estado global + acciones (hook useTorneo)
│   │
│   ├── enlaces.ts                   enlaces externos (política de privacidad)
│   │
│   ├── idioma/                      ← Textos de la app
│   │   ├── es.ts                    todos los textos en español (define las claves y el tipo Textos)
│   │   ├── en.ts                    los mismos textos en inglés (TypeScript avisa si falta uno)
│   │   ├── idioma.tsx               IdiomaProvider, useTextos(), useIdioma(): Auto / Español / English
│   │   └── actual.ts                textos() del idioma activo, para la lógica (avisos, rondas…)
│   │
│   ├── components/
│   │   ├── ui/                      piezas genéricas: Boton, Selector, CampoNumero, Tarjeta…
│   │   ├── comunes/                 cabecera, herramientas, marcador, aviso, pantalla de carga,
│   │   │                            Bienvenida (inicio), FondoBalones (fondo decorativo),
│   │   │                            MenuFlotante (engranaje: estilo, idioma, respaldo, torneos, jugadores)
│   │   ├── liga/                    tabla de posiciones (solo lectura), nuevo partido, historial
│   │   ├── jugadores/               lista y tarjeta editable de cada jugador
│   │   ├── fixture/                 controles, próximo partido, lista de fechas,
│   │   │                            PartidaRey (el que gana sigue)
│   │   ├── eliminatoria/            controles, llave, cruce, campeón
│   │   └── estadisticas/            ranking, ficha del jugador, uno vs uno, historial
│   │
│   └── theme/tema.tsx               los 3 estilos: colores, fuentes, esquinas y espaciados
│
├── assets/images/                   íconos de la app (generados con el script)
├── public/privacidad.html           política de privacidad (en la web: /privacidad)
├── scripts/generar-iconos.mjs       genera los íconos S-CUP como PNG
├── app.json                         configuración de Expo (nombre, identificador, íconos…)
├── eas.json                         perfiles de compilación de EAS Build
└── LICENSE                          derechos reservados + licencias de terceros
```

## Arquitectura

```
 Pantallas (src/app)  ──usan──▶  Componentes (src/components)
                                        │
                                        ▼  useTorneo()
                          TorneoContext (estado + acciones)
                                        │
                     ┌──────────────────┼───────────────────┐
                     ▼                  ▼                   ▼
             Lógica pura         Validación         Almacenamiento
        (tabla, fixture,        (limpiar.ts)       (localStorage /
          eliminatoria)                              expo-sqlite)
```

- **Un solo estado**: todo el torneo es un objeto `Torneo` (ver
  [`tipos.ts`](src/torneo/tipos.ts)) que vive en `TorneoContext`.
- **Acciones centralizadas**: los componentes nunca modifican el estado directamente; llaman
  acciones como `agregarEquipo`, `guardarResultadoFixture` o `editarCruce`.
- **Guardado automático**: cada acción copia el estado, aplica el cambio, lo publica a React y
  lo guarda en el dispositivo.
- **Lógica separada de la interfaz**: `src/torneo/` no importa nada de React Native, así que se
  prueba por separado (ver [`src/torneo/__pruebas__/`](src/torneo/__pruebas__/)) y se puede reutilizar.
- **Estilos por tema**: cada componente arma sus estilos con
  `useEstilos((colores, fuentes, forma) => StyleSheet.create(...))`. `forma.esquinas(r)` da las
  esquinas cortadas en Estadio y redondeadas en Claro/Oscuro.
- **Almacenamiento multiplataforma**: en iOS y Android `localStorage` lo provee
  `expo-sqlite`; en web se usa el del navegador. Metro elige el archivo correcto
  (`activar-almacenamiento.ts` o `.web.ts`).
- **Textos traducibles**: ningún componente tiene textos escritos a mano; los toma con
  `const tx = useTextos()` (ej. `tx.liga.sumar`). Los textos con datos son funciones
  (`tx.avisos.creado(titulo)`, `tx.comun.partidos(3)` → "3 partidos" / "3 matches"). El código que
  no es un componente (avisos de `TorneoContext`, nombres de rondas, decimales) usa `textos()`
  de `src/idioma/actual.ts`, que por defecto es español, así que las pruebas no dependen del teléfono.
  Los datos guardados (tipos de partido, vistas) usan códigos internos que solo se traducen al mostrarse.

**Tecnologías:** Expo SDK 58 · React Native 0.88 · React 19 · Expo Router (pestañas + modal) ·
TypeScript estricto · React Compiler · expo-localization · expo-sqlite · expo-file-system · expo-sharing · expo-document-picker ·
Google Fonts Saira y Outfit · Jest (jest-expo) para las pruebas.

## Personalización

| Quiero cambiar…              | Dónde                                                       |
|------------------------------|-------------------------------------------------------------|
| Colores, fuentes o esquinas de un estilo | `TEMAS` en [`src/theme/tema.tsx`](src/theme/tema.tsx) |
| Desde cuántos partidos hay "invicto" | `MIN_INVICTO` en [`estadisticas.ts`](src/torneo/estadisticas.ts) |
| Partidos por página del historial | `POR_PAGINA` en [`Historial.tsx`](src/components/estadisticas/Historial.tsx) |
| Duración de la pantalla de carga | `TIEMPOS` en [`PantallaCarga.tsx`](src/components/comunes/PantallaCarga.tsx) |
| Balones del fondo (diseño, posición, opacidad) | `BALONES` e `INTENSIDAD_FONDO` en [`FondoBalones.tsx`](src/components/comunes/FondoBalones.tsx) |
| Cualquier texto de la app (en los dos idiomas) | [`src/idioma/es.ts`](src/idioma/es.ts) y [`src/idioma/en.ts`](src/idioma/en.ts) |
| Agregar otro idioma | crear `xx.ts` con el tipo `Textos` y sumarlo a `DICCIONARIOS` en [`idioma.tsx`](src/idioma/idioma.tsx) y a `supportedLocales` en `app.json` |
| Puntos por victoria/empate/penales | `aplicarPartido` y `resultadoLocal` en [`tabla.ts`](src/torneo/tabla.ts) |
| Criterios de desempate       | `ordenados` en [`tabla.ts`](src/torneo/tabla.ts)            |
| Formatos de eliminatoria     | `FORMATOS` en [`eliminatoria.ts`](src/torneo/eliminatoria.ts) |
| Ícono de la app              | edita `logo()` / `fondo()` en [`generar-iconos.mjs`](scripts/generar-iconos.mjs) y ejecuta `npm run iconos` |
| Nombre visible de la app     | `"name"` en [`app.json`](app.json)                          |

## Datos y respaldos

- Los datos se guardan **solo en el dispositivo**. Si desinstalas la app (o borras los datos del
  navegador) se pierden, así que exporta un respaldo de vez en cuando.
- **Exportar respaldo**: crea un **archivo `.json`** con el torneo abierto
  (ej. `sofa-cup-Copa-Psicola-2026-12-08.json`).
  - En el celular se abre el menú *Compartir*: guárdalo en Google Drive, Archivos/Descargas,
    o mándalo por WhatsApp o correo.
  - En web se descarga directo.
- **Importar respaldo**: abre el selector de archivos; elige el `.json` y se agrega como un
  **torneo nuevo** (no borra el que tienes abierto). Así puedes pasar un torneo de un
  teléfono a otro.
- Si el respaldo te llegó como texto, usa el enlace *"¿Tienes el respaldo como texto? Pégalo aquí"*.
  Si el texto no sirve, el motivo aparece en rojo dentro del mismo cuadro.
- La importación es tolerante: acepta el archivo tal cual, texto con basura alrededor (reenviado
  por WhatsApp o correo), comillas "curvas" y respaldos con varios torneos.
- Si un archivo no se puede leer, el aviso muestra el motivo real (y queda en la consola de
  Expo como `[Importar respaldo]`).
- **Vaciar torneo** borra los jugadores y partidos solo del torneo abierto; los demás no se tocan.
- Los respaldos son compatibles con la versión HTML original de la tabla. Si la app encuentra
  datos de la versión anterior (de un solo torneo), los pasa solos a la nueva biblioteca
  (clave `tablaPosiciones:v1` → `sofaCup:biblioteca:v2`).

## Comandos útiles

| Comando                 | Qué hace                                       |
|-------------------------|------------------------------------------------|
| `npx expo start`        | Inicia el servidor de desarrollo               |
| `npx expo lint`         | Revisa el código con ESLint                    |
| `npx tsc --noEmit`      | Revisa los tipos de TypeScript                 |
| `npm test`              | Corre las pruebas automáticas de la lógica     |
| `npm run test:watch`    | Las vuelve a correr cada vez que guardas       |
| `npx expo-doctor`       | Diagnostica problemas de configuración         |
| `npx expo install --fix`| Corrige versiones incompatibles de librerías   |
| `npm run iconos`        | Regenera los íconos de la app                  |
| `npm run build:web`     | Genera la versión web en `dist/` (Cloudflare)  |

## Problemas conocidos

- **El idioma necesita un build nuevo**: `expo-localization` es un módulo nativo, así que las
  versiones ya instaladas no lo reciben con `eas update`; hay que generar la app otra vez.
- Los nombres guardados por el usuario (ej. un torneo llamado "Nuevo torneo") no se traducen al
  cambiar de idioma: son datos, no textos de la interfaz.
- **En Expo Go se ve el ícono y el splash de Expo**, no los de S-CUP. Para verlos hay que
  generar un build propio (ver [Generar la app](#generar-la-app-apk)).
- En web la app funciona como página única (`"output": "single"` en `app.json`), sin
  renderizado en el servidor.

## Licencia

Software propietario: © 2026 cooper8k, todos los derechos reservados. Ver [`LICENSE`](LICENSE)
(incluye las licencias de los componentes de terceros). Política de privacidad:
[`public/privacidad.html`](public/privacidad.html) (en la web queda en `/privacidad`).
