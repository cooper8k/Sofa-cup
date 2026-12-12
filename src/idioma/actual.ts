/**
 * Textos del idioma activo, para el código que no es un componente
 * (avisos del TorneoContext, errores de almacenamiento, nombres de rondas...).
 *
 * No depende de React ni de Expo: por defecto es español (así las pruebas
 * siguen igual) y <IdiomaProvider> lo cambia al idioma elegido.
 */
import { es, type Textos } from './es';

let actual: Textos = es;

/** Textos del idioma activo (leer en el momento de usarlos, no guardarlos). */
export const textos = (): Textos => actual;

export const fijarTextos = (t: Textos) => {
  actual = t;
};
