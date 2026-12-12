/**
 * Calendario completo del fixture, fecha por fecha (se ve en la pantalla
 * "Resultados"). En cada partido puedes:
 *   ▶  jugarlo ahora (aunque no sea su turno)
 *   ×  deshacer su resultado
 */
import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { BotonIcono, estiloIcono } from '@/components/ui/BotonIcono';
import { Subtitulo } from '@/components/ui/Tarjeta';
import { partidoActual } from '@/torneo/fixture';
import { buscarEquipo, nombreDe } from '@/torneo/tabla';
import type { PartidoFixture } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export function ListaJornadas() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, elegido } = useTorneo();
  const tx = useTextos();
  const { width } = useWindowDimensions();
  const F = torneo.fixture;
  if (!F) return null;

  const todos = F.jornadas.flat();
  const jugados = todos.filter((m) => m.pid).length;
  const enFixture = new Set(todos.flatMap((m) => [m.local, m.visita]));
  const actualId = partidoActual(torneo, elegido)?.m.id;
  // Dos columnas en pantallas anchas
  const columnas = width >= 700 ? 2 : 1;

  return (
    <View>
      <Subtitulo texto={tx.fixture.resumen(jugados, todos.length)} />
      <View style={estilos.grilla}>
        {F.jornadas.map((partidos, j) => {
          // Quién descansa en esta fecha (número impar de equipos)
          const juegan = new Set(partidos.flatMap((m) => [m.local, m.visita]));
          const descansan = [...enFixture].filter((id) => !juegan.has(id) && buscarEquipo(torneo, id));
          const esVuelta = F.vuelta && j >= F.jornadas.length / 2;

          return (
            <View key={j} style={[estilos.jornada, { width: columnas === 2 ? '48.5%' : '100%' }]}>
              <Text style={estilos.tituloJornada}>
                {tx.fixture.fechaN(j + 1)}
                {esVuelta ? tx.fixture.vuelta : ''}
              </Text>
              {partidos.map((m) => (
                <FilaFixture key={m.id} partido={m} esActual={m.id === actualId} />
              ))}
              {descansan.length > 0 && (
                <Text style={estilos.descansa}>
                  {tx.fixture.descansa}
                  {descansan.map((id) => nombreDe(torneo, id)).join(', ')}
                </Text>
              )}
            </View>
          );
        })}
      </View>
    </View>
  );
}

function FilaFixture({ partido: m, esActual }: { partido: PartidoFixture; esActual: boolean }) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo, elegirPartido, deshacerResultadoFixture } = useTorneo();
  const tx = useTextos();
  const resultado = m.pid ? torneo.partidos.find((x) => x.id === m.pid) : undefined;
  const ganaLocal = !!resultado && resultado.gl > resultado.gv;
  const ganaVisita = !!resultado && resultado.gv > resultado.gl;
  const jugable = !m.pid && !!buscarEquipo(torneo, m.local) && !!buscarEquipo(torneo, m.visita);
  const nl = nombreDe(torneo, m.local);
  const nv = nombreDe(torneo, m.visita);

  const jugarAhora = () => {
    elegirPartido(m.id);
    // Cierra "Resultados" y vuelve a la pestaña Fixture
    router.dismissTo('/fixture');
  };

  return (
    <View style={[estilos.fila, esActual && estilos.filaActual]}>
      <Text style={[estilos.nombre, estilos.derecha, ganaLocal && estilos.gano]} numberOfLines={1}>
        {nl}
      </Text>
      <Text style={[estilos.resultado, !resultado && estilos.pendiente]}>
        {resultado ? `${resultado.gl} - ${resultado.gv}` : tx.fixture.vsMin}
      </Text>
      <Text style={[estilos.nombre, ganaVisita && estilos.gano]} numberOfLines={1}>
        {nv}
      </Text>

      {m.pid ? (
        <BotonIcono
          icono="close"
          colorPresionado={colores.magenta}
          etiqueta={tx.fixture.deshacerResultado}
          onPress={() => deshacerResultadoFixture(m.id)}
        />
      ) : jugable ? (
        <BotonIcono
          icono="play"
          colorPresionado={colores.cian}
          etiqueta={tx.fixture.jugarAhora(nl, nv)}
          onPress={jugarAhora}
        />
      ) : (
        <View style={estiloIcono} />
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  grilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 14, marginTop: 8 },
  jornada: {
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 12,
    borderRadius: forma.suave(12),
  },
  tituloJornada: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 19,
    color: colores.cian,
    textTransform: fuentes.mayusculas,
    marginBottom: 6,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: alfa(colores.contraste, '0f'),
  },
  filaActual: { backgroundColor: alfa(colores.lima, '12'), borderRadius: forma.suave(6) },
  nombre: {
    flex: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  derecha: { textAlign: 'right' },
  gano: { color: colores.lima },
  resultado: {
    minWidth: 58,
    borderRadius: forma.suave(8),
    overflow: 'hidden',
    textAlign: 'center',
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 18,
    color: colores.tinta,
    backgroundColor: forma.redondeada ? colores.fondo : colores.textoSobreAcento,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 8,
  },
  pendiente: { color: colores.apagado, fontStyle: 'normal', fontSize: 14, fontFamily: fuentes.condensadaSemi },
  descansa: {
    color: colores.apagado,
    fontFamily: fuentes.texto,
    fontSize: 14,
    paddingTop: 6,
    borderTopWidth: 1,
    borderTopColor: alfa(colores.contraste, '0f'),
  },
});
