/**
 * Caja de confirmación en línea ("¿Seguro? Sí / Cancelar") para acciones
 * que borran datos. Se muestra solo cuando `visible` es true.
 */
import { StyleSheet, Text, View } from 'react-native';

import { colores, fuentes } from '@/theme/tema';

import { Boton } from './Boton';

type Props = {
  visible: boolean;
  mensaje: string;
  textoSi: string;
  alConfirmar: () => void;
  alCancelar: () => void;
};

export function Confirmacion({ visible, mensaje, textoSi, alConfirmar, alCancelar }: Props) {
  if (!visible) return null;
  return (
    <View style={estilos.caja} accessibilityRole="alert">
      <Text style={estilos.texto}>{mensaje}</Text>
      <View style={estilos.botones}>
        <Boton titulo={textoSi} variante="peligro" onPress={alConfirmar} />
        <Boton titulo="Cancelar" variante="fantasma" onPress={alCancelar} />
      </View>
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    marginTop: 10,
    gap: 8,
    backgroundColor: '#ff2e8814',
    borderWidth: 1,
    borderColor: '#ff2e8855',
    padding: 12,
  },
  texto: { color: colores.tinta, fontFamily: fuentes.texto, fontSize: 15 },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
