/**
 * Corazón de la pestaña Fixture: muestra el partido que toca jugar
 * (o el elegido a mano), con su marcador para anotar el resultado,
 * la barra de progreso y el acceso a todos los resultados.
 *
 * Si no hay fixture, explica cómo crearlo; si ya se jugó todo, muestra
 * al campeón de la liga.
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Marcador, NombreJugador } from '@/components/comunes/Marcador';
import { Boton } from '@/components/ui/Boton';
import { PartidaRey } from './PartidaRey';
import { partidoActual } from '@/torneo/fixture';
import { buscarEquipo } from '@/torneo/tabla';
import type { PartidoFixture } from '@/torneo/tipos';
import { useTablaOrdenada, useTorneo } from '@/torneo/TorneoContext';
import { leerMarcador } from '@/torneo/utilidades';
import { alfa, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

export function ProximoPartido() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, elegido } = useTorneo();
  const tabla = useTablaOrdenada();
  const F = torneo.fixture;
  const n = torneo.equipos.length;

  // Modo "el que gana sigue": tiene su propio panel
  if (torneo.rey) return <PartidaRey />;

  // Sin fixture todavía
  if (!F) {
    return (
      <Text style={estilos.vacio}>
        {n < 2
          ? 'Agrega al menos 2 jugadores para armar el fixture.'
          : `Hay ${n} jugadores. Elige el formato y aprieta «Generar fixture»: se arma el calendario completo y te va diciendo quién juega. O elige «El que gana sigue»: el ganador se queda en cancha.`}
      </Text>
    );
  }

  const todos = F.jornadas.flat();
  const jugados = todos.filter((m) => m.pid).length;
  const actual = partidoActual(torneo, elegido);

  // Equipos agregados después de generar el fixture
  const enFixture = new Set(todos.flatMap((m) => [m.local, m.visita]));
  const nuevos = torneo.equipos.filter((e) => !enFixture.has(e.id));

  return (
    <View>
      {actual ? (
        // `key` reinicia el marcador cuando cambia el partido
        <TarjetaPartido
          key={actual.m.id}
          partido={actual.m}
          titulo={`${actual.elegido ? 'PARTIDO ELEGIDO' : 'PRÓXIMO PARTIDO'} · FECHA ${actual.j + 1}`}
          pie={`${jugados} de ${todos.length} partidos jugados`}
        />
      ) : (
        <View style={estilos.terminado}>
          <Text style={estilos.terminadoTitulo}>¡Fixture terminado!</Text>
          {tabla[0] && (
            <Text style={estilos.texto}>
              Campeón de la liga: <Text style={estilos.campeon}>{tabla[0].nombre}</Text>
            </Text>
          )}
        </View>
      )}

      {/* Barra de progreso */}
      <View
        style={estilos.barra}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: todos.length, now: jugados }}>
        <View
          style={[estilos.relleno, { width: `${todos.length ? (jugados / todos.length) * 100 : 0}%` }]}
        />
      </View>

      {nuevos.length > 0 && (
        <Text style={estilos.nota}>
          {nuevos.map((e) => e.nombre).join(', ')} no {nuevos.length > 1 ? 'están' : 'está'} en el
          fixture. Genera uno nuevo para incluir{nuevos.length > 1 ? 'los' : 'lo'}.
        </Text>
      )}

      <Boton
        titulo={`Ver resultados del fixture (${jugados}/${todos.length})`}
        variante="contorno"
        onPress={() => router.push({ pathname: '/resultados', params: { modo: 'fixture' } })}
        estilo={{ marginTop: 14 }}
      />
    </View>
  );
}

/** Tarjeta con el marcador para anotar el resultado de un partido. */
function TarjetaPartido({
  partido,
  titulo,
  pie,
}: {
  partido: PartidoFixture;
  titulo: string;
  pie: string;
}) {
  const estilos = useEstilos(crearEstilos);
  const { torneo, guardarResultadoFixture } = useTorneo();
  const [gl, setGl] = useState('0');
  const [gv, setGv] = useState('0');
  const local = buscarEquipo(torneo, partido.local);
  const visita = buscarEquipo(torneo, partido.visita);

  const guardar = () => guardarResultadoFixture(partido.id, leerMarcador(gl), leerMarcador(gv));

  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.etiqueta}>
        <Text style={estilos.etiquetaTexto}>{titulo}</Text>
      </View>

      <Marcador
        izquierda={<NombreJugador nombre={local?.nombre ?? '(eliminado)'} club={local?.club} />}
        derecha={<NombreJugador nombre={visita?.nombre ?? '(eliminado)'} club={visita?.club} />}
        golesLocal={gl}
        golesVisita={gv}
        alCambiarLocal={setGl}
        alCambiarVisita={setGv}
        nombreLocal={local?.nombre ?? ''}
        nombreVisita={visita?.nombre ?? ''}
        alEnviar={guardar}
      />

      <View style={estilos.acciones}>
        <Text style={estilos.nota}>{pie}</Text>
        <Boton titulo="Guardar resultado" onPress={guardar} />
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  vacio: {
    padding: 36,
    textAlign: 'center',
    color: colores.apagado,
    fontFamily: fuentes.texto,
    fontSize: 15,
  },
  tarjeta: {
    marginTop: 20,
    padding: 16,
    backgroundColor: colores.panelResaltado,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(20),
  },
  etiqueta: {
    alignSelf: 'flex-start',
    borderRadius: forma.suave(8),
    backgroundColor: colores.lima,
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginBottom: 14,
    transform: [{ skewX: fuentes.inclinado ? '-12deg' : '0deg' }],
  },
  etiquetaTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: 1,
    color: colores.textoSobreAcento,
  },
  acciones: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
  },
  terminado: {
    marginTop: 20,
    borderRadius: forma.suave(12),
    padding: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colores.oro,
    backgroundColor: colores.panel1,
  },
  terminadoTitulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 30,
    color: colores.oro,
    textTransform: fuentes.mayusculas,
  },
  texto: { color: colores.tinta, fontFamily: fuentes.texto, fontSize: 16, textAlign: 'center' },
  campeon: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 24,
    color: colores.lima,
  },
  barra: { height: 8, borderRadius: forma.suave(4), backgroundColor: alfa(colores.contraste, '12'), marginTop: 18, marginBottom: 6, overflow: 'hidden' },
  relleno: { height: '100%', backgroundColor: colores.lima },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14 },
});
