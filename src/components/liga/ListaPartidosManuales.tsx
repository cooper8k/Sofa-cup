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
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export function ListaPartidosManuales() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo, quitarPartido } = useTorneo();
  const tx = useTextos();
  const sueltos = torneo.partidos.filter((m) => !m.fx);
  if (!sueltos.length) return null;

  return (
    <View>
      <Subtitulo texto={tx.liga.anotados(sueltos.length)} />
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
              etiqueta={tx.liga.deshacer(nl, nv)}
              onPress={() => quitarPartido(m.id)}
            />
          </View>
        );
      })}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: alfa(colores.contraste, '0f'),
  },
  nombre: {
    flex: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 16,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  derecha: { textAlign: 'right' },
  gano: { color: colores.lima },
  resultado: {
    borderRadius: forma.suave(8),
    backgroundColor: forma.redondeada ? colores.fondo : colores.textoSobreAcento,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 12,
    paddingVertical: 2,
    transform: [{ skewX: fuentes.inclinado ? '-10deg' : '0deg' }],
  },
  resultadoTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 20,
    color: colores.tinta,
  },
});
