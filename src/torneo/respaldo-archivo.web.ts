/**
 * Respaldos como ARCHIVO en el navegador.
 *
 *  - Exportar: descarga directa del `.json`.
 *  - Importar: abre el selector de archivos del navegador y devuelve el
 *    texto del archivo elegido.
 *
 * (La versión para iOS/Android está en `respaldo-archivo.ts`.)
 */

/** Descarga el respaldo como archivo `.json`. */
export async function exportarArchivo(json: string, nombreArchivo: string): Promise<void> {
  const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nombreArchivo;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Abre el selector de archivos del navegador y devuelve el contenido,
 * o null si el usuario cerró el selector sin elegir.
 */
export function elegirArchivo(): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json,application/json';
    input.onchange = () => {
      const archivo = input.files?.[0];
      if (!archivo) return resolve(null);
      archivo.text().then(resolve, reject);
    };
    // Si el usuario cancela, algunos navegadores avisan con "cancel"
    input.addEventListener('cancel', () => resolve(null));
    input.click();
  });
}
