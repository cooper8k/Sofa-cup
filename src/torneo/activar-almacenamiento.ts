/**
 * iOS / Android: activa `globalThis.localStorage` usando expo-sqlite.
 *
 * Existe una versión `.web.ts` de este archivo que no hace nada: el
 * navegador ya trae localStorage, y así evitamos que Metro intente
 * empaquetar el WebAssembly de expo-sqlite en web.
 * (Metro elige solo el archivo correcto según la plataforma.)
 */
import 'expo-sqlite/localStorage/install';
