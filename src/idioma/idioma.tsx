/**
 * Idioma de la app: español o inglés.
 *
 * - "Auto" (por defecto): español si el teléfono está en español, si no inglés.
 * - La elección se guarda en el dispositivo (`localStorage`).
 * - Componentes: `useTextos()` devuelve los textos y vuelve a dibujar al cambiar.
 * - Fuera de componentes: `textos()` de `./actual`.
 */
import { getLocales } from 'expo-localization';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

import { fijarTextos } from './actual';
import { en } from './en';
import { es, type Textos } from './es';

export type Idioma = 'es' | 'en';
export type PreferenciaIdioma = 'auto' | Idioma;

export const DICCIONARIOS: Record<Idioma, Textos> = { es, en };
/** Nombre de cada idioma escrito en ese mismo idioma (así se reconoce siempre). */
export const NOMBRE_IDIOMA: Record<Idioma, string> = { es: 'Español', en: 'English' };
export const ORDEN_IDIOMAS: PreferenciaIdioma[] = ['auto', 'es', 'en'];

const CLAVE_IDIOMA = 'sofaCup:idioma';

function leerPreferencia(): PreferenciaIdioma {
  try {
    const v = globalThis.localStorage?.getItem(CLAVE_IDIOMA);
    if (v === 'es' || v === 'en' || v === 'auto') return v;
  } catch {}
  return 'auto';
}

/** Idioma del teléfono / navegador: español o, si no, inglés. */
function idiomaDelDispositivo(): Idioma {
  try {
    return getLocales()[0]?.languageCode === 'es' ? 'es' : 'en';
  } catch {
    return 'es';
  }
}

const resolver = (p: PreferenciaIdioma): Idioma => (p === 'auto' ? idiomaDelDispositivo() : p);

// Se decide al cargar el módulo, antes de leer el torneo guardado (por si hay que avisar un error)
const preferenciaInicial = leerPreferencia();
fijarTextos(DICCIONARIOS[resolver(preferenciaInicial)]);

type Valor = {
  idioma: Idioma;
  preferencia: PreferenciaIdioma;
  cambiarIdioma: (p: PreferenciaIdioma) => void;
  t: Textos;
};

const Contexto = createContext<Valor | null>(null);

export function IdiomaProvider({ children }: { children: ReactNode }) {
  const [preferencia, setPreferencia] = useState(preferenciaInicial);
  const idioma = resolver(preferencia);

  const valor = useMemo<Valor>(() => {
    const cambiarIdioma = (p: PreferenciaIdioma) => {
      try {
        globalThis.localStorage?.setItem(CLAVE_IDIOMA, p);
      } catch {}
      fijarTextos(DICCIONARIOS[resolver(p)]);
      setPreferencia(p);
    };
    return { idioma, preferencia, cambiarIdioma, t: DICCIONARIOS[idioma] };
  }, [idioma, preferencia]);

  return <Contexto.Provider value={valor}>{children}</Contexto.Provider>;
}

export function useIdioma(): Valor {
  const v = useContext(Contexto);
  if (!v) throw new Error('useIdioma debe usarse dentro de <IdiomaProvider>');
  return v;
}

/** Textos del idioma activo. */
export const useTextos = (): Textos => useIdioma().t;
