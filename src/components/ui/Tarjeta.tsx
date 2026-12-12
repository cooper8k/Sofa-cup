/**
 * Panel con fondo oscuro y borde: el contenedor base de cada sección.
 * Opcionalmente muestra un título con la barrita lima a la izquierda.
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

type Props = {
  titulo?: string;
  children: ReactNode;
  estilo?: StyleProp<ViewStyle>;
};

export function Tarjeta({ titulo, children, estilo }: Props) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={[estilos.tarjeta, estilo]}>
      {titulo ? <TituloSeccion texto={titulo} /> : null}
      {children}
    </View>
  );
}

/** Título grande en cursiva con la barra lima inclinada. */
export function TituloSeccion({ texto }: { texto: string }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.filaTitulo}>
      <View style={estilos.barra} />
      <Text style={estilos.titulo} accessibilityRole="header">
        {texto}
      </Text>
    </View>
  );
}

/** Subtítulo pequeño en mayúsculas (p. ej. "Partidos anotados a mano"). */
export function Subtitulo({ texto }: { texto: string }) {
  const estilos = useEstilos(crearEstilos);
  return <Text style={estilos.subtitulo}>{texto}</Text>;
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 16,
    ...forma.esquinas(16),
  },
  filaTitulo: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  barra: {
    width: 6,
    height: 24,
    backgroundColor: colores.lima,
    marginRight: 10,
    borderRadius: forma.suave(3),
    transform: [{ skewX: fuentes.inclinado ? '-14deg' : '0deg' }],
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 28,
    lineHeight: 32,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
    flexShrink: 1,
  },
  subtitulo: {
    marginTop: 18,
    marginBottom: 4,
    fontFamily: fuentes.condensada,
    fontSize: 15,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
  },
});
