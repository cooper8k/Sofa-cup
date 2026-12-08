/**
 * Historial de partidos anotados a mano desde "Agregar partido"
 * (los del fixture van en su propio listado). El más reciente primero.
 * La × deshace el partido y lo resta de la tabla.
 */
import { StyleSheet, Text, View } from 'react-native';

import { BotonIcono } from '@/components/ui/BotonIcono';
import { Subtitulo } from '@/components/ui/Tarjeta';
import { nombreDe } from '@/torneo/tabla';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

export function ListaPartidosManuales() {
  const { torneo, quitarPartido } = useTorneo();
  const sueltos = torneo.partidos.filter((m) => !m.fx);
  if (!sueltos.length) return null;

  return (
    <View>
      <Subtitulo texto={`Partidos anotados a mano (${sueltos.length})`} />
      {[...sueltos].reverse().map((m) => {
        const nl = nombreDe(torneo, m.local, m.nl);
        const nv = nombreDe(torneo, m.visita, m.nv);
        return (
          <View key={m.id} style={estilos.fila}>
            <Text style={[estilos.nombre, estilos.derecha, m.gl > m.gv && estilos.gano]} numberOfLines={1}>
              {nl}
            </Text>
            <View style={estilos.resultado}>
              <Text style={estilos.resultadoTexto}>
                {m.gl} - {m.gv}
              </Text>
            </View>
            <Text style={[estilos.nombre, m.gv > m.gl && estilos.gano]} numberOfLines={1}>
              {nv}
            </Text>
            <BotonIcono
              icono="close"
              colorPresionado={colores.magenta}
              etiqueta={`Deshacer ${nl} contra ${nv}`}
              onPress={() => quitarPartido(m.id)}
            />
          </View>
        );
      })}
    </View>
  );
}

const estilos = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: '#ffffff0f',
  },
  nombre: {
    flex: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 16,
    color: colores.tinta,
    textTransform: 'uppercase',
  },
  derecha: { textAlign: 'right' },
  gano: { color: colores.lima },
  resultado: {
    backgroundColor: colores.textoSobreAcento,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 12,
    paddingVertical: 2,
    transform: [{ skewX: '-10deg' }],
  },
  resultadoTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 20,
    color: colores.tinta,
  },
});
