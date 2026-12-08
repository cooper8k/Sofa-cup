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

/** Escribe el respaldo en un archivo y abre "Compartir". */
export async function exportarArchivo(json: string, nombreArchivo: string): Promise<void> {
  if (!(await Sharing.isAvailableAsync())) {
    throw new Error('Compartir no está disponible en este dispositivo.');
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
    dialogTitle: 'Guardar o enviar respaldo',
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
 * Lee un archivo como texto probando dos caminos, porque según el teléfono
 * y de dónde venga el archivo (Descargas, Drive, WhatsApp...) uno puede
 * fallar:
 *  1. La API nueva de expo-file-system (`File.text()`).
 *  2. La API "legacy" (`readAsStringAsync`), más permisiva con rutas raras
 *     (espacios, acentos, URIs `content://` de Android).
 * Si ambos fallan, el error incluye el motivo real para poder mostrarlo.
 */
async function leerTexto(uri: string): Promise<string> {
  try {
    return await new File(uri).text();
  } catch (errorNuevo) {
    try {
      return await readAsStringAsync(uri);
    } catch (errorLegacy) {
      const motivo = errorLegacy instanceof Error ? errorLegacy.message : String(errorNuevo);
      throw new Error(motivo);
    }
  }
}
