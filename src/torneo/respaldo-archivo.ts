/**
 * Respaldos como ARCHIVO en iOS / Android.
 *
 *  - Exportar: escribe el JSON en un archivo `.json` temporal (caché de la
 *    app) y abre el menú "Compartir" del sistema. Desde ahí se guarda en
 *    Drive, Archivos/Descargas, se manda por WhatsApp, correo, etc.
 *  - Importar: abre el selector de archivos del sistema y devuelve el texto
 *    del archivo elegido (la validación la hace `importarJSON`).
 *
 * La versión para navegador está en `respaldo-archivo.web.ts` (Metro elige
 * sola el archivo correcto según la plataforma).
 */
import * as DocumentPicker from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import { readAsStringAsync } from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { textos } from '@/idioma/actual';

/** Escribe el respaldo en un archivo y abre "Compartir". */
export async function exportarArchivo(json: string, nombreArchivo: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error(textos().respaldo.sinCompartir);
  }

  // Archivo temporal en la caché (el sistema puede limpiarlo; el usuario
  // decide dónde guardarlo de verdad en el menú Compartir).
  const archivo = new File(Paths.cache, nombreArchivo);
  if (archivo.exists) archivo.delete();
  archivo.create();
  await archivo.write(json);

  await Sharing.shareAsync(archivo.uri, {
    mimeType: 'application/json', // Android
    UTI: 'public.json', // iOS
    dialogTitle: textos().respaldo.dialogo,
  });
}

/**
 * Abre el selector de archivos y devuelve el contenido del elegido,
 * o null si el usuario canceló.
 */
export async function elegirArchivo(): Promise<string | null> {
  const resultado = await DocumentPicker.getDocumentAsync({
    // En Android muchos gestores de archivos no marcan los .json con su tipo
    // (aparecen como "octet-stream"), así que se permite cualquier archivo y
    // luego se valida el contenido. En iOS sí se filtra por JSON.
    type: Platform.OS === 'ios' ? ['application/json', 'public.json'] : '*/*',
    copyToCacheDirectory: true,
  });
  if (resultado.canceled || !resultado.assets?.length) return null;

  return leerTexto(resultado.assets[0].uri);
}

/**
 * Lee un archivo como texto probando varios caminos, porque según el
 * teléfono y de dónde venga el archivo (Descargas, Drive, WhatsApp...) uno
 * puede fallar:
 *  1. La API nueva de expo-file-system (`File.text()`).
 *  2. La API "legacy" (`readAsStringAsync`), más permisiva con rutas raras
 *     (espacios, acentos, URIs `content://` de Android).
 *  3. `fetch(uri)`, que en React Native también lee archivos locales.
 * Si todos fallan, el error junta los motivos reales para poder mostrarlos.
 */
async function leerTexto(uri: string): Promise<string> {
  const lectores: [string, () => Promise<string>][] = [
    ['File', () => new File(uri).text()],
    ['legacy', () => readAsStringAsync(uri)],
    [
      'fetch',
      async () => {
        const r = await fetch(uri);
        return r.text();
      },
    ],
  ];
  const motivos: string[] = [];
  for (const [nombre, leer] of lectores) {
    try {
      return await leer();
    } catch (error) {
      motivos.push(`${nombre}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  console.warn('[Importar respaldo] No se pudo leer', uri, motivos);
  throw new Error(motivos.join(' | '));
}
