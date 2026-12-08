/**
 * Genera los íconos de la app (logo S-CUP) como PNG.
 *
 * Uso:   node scripts/generar-iconos.mjs
 *
 * Cómo funciona: arma una página HTML por ícono, con las mismas fuentes
 * Saira de la app, y le saca una captura con Chrome o Edge en modo
 * "headless" (sin ventana). Para cambiar el diseño, edita las funciones
 * `logo()` y `fondo()` de abajo y vuelve a correr el script.
 *
 * Archivos que genera (en assets/images/):
 *   icon.png                     1024×1024  ícono general (iOS, tiendas)
 *   android-icon-foreground.png   512×512   capa frontal del ícono adaptable
 *   android-icon-background.png   512×512   capa de fondo del ícono adaptable
 *   android-icon-monochrome.png   432×432   ícono "temático" de Android 13+
 *   favicon.png                    48×48    pestaña del navegador
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const RAIZ = resolve(import.meta.dirname, '..');
const SALIDA = join(RAIZ, 'assets', 'images');

// Colores (los mismos de src/theme/tema.ts)
const C = {
  fondo: '#070b16',
  lima: '#c6ff3d',
  cian: '#21e6ff',
  tinta: '#eef3ff',
};

// Fuente del logo, tomada de node_modules
const FUENTE = pathToFileURL(
  join(
    RAIZ,
    'node_modules/@expo-google-fonts/saira-condensed/800ExtraBold/SairaCondensed_800ExtraBold.ttf',
  ),
).href;

/** Busca Chrome o Edge instalados (Windows, macOS o Linux). */
function buscarNavegador() {
  const candidatos = [
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
    'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ];
  const encontrado = candidatos.find((r) => existsSync(r));
  if (!encontrado) throw new Error('No encontré Chrome ni Edge instalados.');
  return encontrado;
}

/**
 * El logo "S-CUP" con la barra inclinada debajo.
 * @param tam       tamaño de letra en px
 * @param mono      true = todo blanco (ícono monocromo)
 */
function logo(tam, mono = false) {
  const col = (c) => (mono ? '#fff' : c);
  return `
    <div class="logo" style="font-size:${tam}px">
      <span style="color:${col(C.lima)}">S</span><span style="color:${col(C.cian)}">-</span><span style="color:${col(C.tinta)}">CUP</span>
    </div>
    <div class="barra" style="width:${tam * 1.7}px;height:${Math.max(2, tam * 0.07)}px">
      <i style="background:${col(C.lima)}"></i><i style="background:${col(C.cian)}"></i>
    </div>`;
}

/** Fondo azul noche con los dos resplandores del diseño. */
const fondo = () => `
  background:
    radial-gradient(60% 60% at 85% 0%, #1b2f6baa, transparent 70%),
    radial-gradient(60% 60% at 0% 100%, #c6ff3d22, transparent 70%),
    ${C.fondo};`;

/** Página HTML base de tamaño fijo. */
function pagina(tam, cuerpo, estiloFondo = 'background:transparent;') {
  return `<!DOCTYPE html><html><head><style>
    @font-face { font-family: Logo; src: url("${FUENTE}"); }
    html, body { margin:0; width:${tam}px; height:${tam}px; overflow:hidden; }
    body { ${estiloFondo} display:flex; flex-direction:column; align-items:center; justify-content:center; }
    .logo { font-family: Logo; font-style: italic; line-height: 1; letter-spacing: 0.02em;
            padding-right: 0.08em; white-space: nowrap; }
    .barra { display:flex; transform: skewX(-20deg); margin-top: 0.02em; }
    .barra i { flex:1; }
  </style></head><body>${cuerpo}</body></html>`;
}

/** Lista de íconos: [archivo, tamaño, html] */
const ICONOS = [
  // Ícono principal: logo grande sobre el fondo
  ['icon.png', 1024, pagina(1024, logo(330), fondo())],

  // Android adaptable: el sistema recorta la imagen (círculo, gota...), así
  // que el logo va dentro de la "zona segura" central (~60 % del lado).
  ['android-icon-foreground.png', 512, pagina(512, logo(118))],
  ['android-icon-background.png', 512, pagina(512, '', fondo())],
  ['android-icon-monochrome.png', 432, pagina(432, logo(100, true))],

  // Favicon: a 48 px "S-CUP" no se lee, así que solo va la S
  [
    'favicon.png',
    48,
    pagina(
      48,
      `<div class="logo" style="font-size:44px;color:${C.lima};padding-right:4px">S</div>`,
      `background:${C.fondo};`,
    ),
  ],
];

const navegador = buscarNavegador();
const temporal = mkdtempSync(join(tmpdir(), 'iconos-scup-'));

try {
  for (const [archivo, tam, html] of ICONOS) {
    const rutaHtml = join(temporal, archivo + '.html');
    writeFileSync(rutaHtml, html);
    execFileSync(navegador, [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--force-device-scale-factor=1',
      '--default-background-color=00000000', // fondo transparente
      `--user-data-dir=${join(temporal, 'perfil')}`,
      `--window-size=${tam},${tam}`,
      `--screenshot=${join(SALIDA, archivo)}`,
      pathToFileURL(rutaHtml).href,
    ], { stdio: 'ignore' });
    console.log(`✓ ${archivo} (${tam}×${tam})`);
  }
} finally {
  rmSync(temporal, { recursive: true, force: true });
}
