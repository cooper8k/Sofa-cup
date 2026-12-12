/**
 * Caja de confirmación en línea ("¿Seguro? Sí / Cancelar") para acciones
 * que borran datos. Se muestra solo cuando `visible` es true.
 */
import { StyleSheet, Text, View } from 'react-native';

import { alfa, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

import { Boton } from './Boton';
import { useTextos } from '@/idioma/idioma';

type Props = {
  visible: boolean;
  mensaje: string;
  textoSi: string;
  alConfirmar: () => void;
  alCancelar: () => void;
};

export function Confirmacion({ visible, mensaje, textoSi, alConfirmar, alCancelar }: Props) {
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  if (!visible) return null;
  return (
    <View style={estilos.caja} accessibilityRole="alert">
      <Text style={estilos.texto}>{mensaje}</Text>
      <View style={estilos.botones}>
        <Boton titulo={textoSi} variante="peligro" onPress={alConfirmar} />
        <Boton titulo={tx.comun.cancelar} variante="fantasma" onPress={alCancelar} />
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  caja: {
    marginTop: 10,
    borderRadius: forma.suave(10),
    gap: 8,
    backgroundColor: alfa(colores.magenta, '14'),
    borderWidth: 1,
    borderColor: alfa(colores.magenta, '55'),
    padding: 12,
  },
  texto: { color: colores.tinta, fontFamily: fuentes.texto, fontSize: 15 },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
