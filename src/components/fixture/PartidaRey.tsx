/**
 * Pestaña Fixture en modo "el que gana sigue":
 *  - tarjeta con el partido en cancha (el que está vs el que entra) para
 *    anotar el resultado; si empatan, aparece la fila de penales,
 *  - la fila de espera, la racha del que está en cancha y el récord,
 *  - deshacer el último partido y el historial de este modo (de 10 en 10).
 */
import { useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Marcador, NombreJugador } from '@/components/comunes/Marcador';
import { Historial } from '@/components/estadisticas/Historial';
import { Boton } from '@/components/ui/Boton';
import { Subtitulo } from '@/components/ui/Tarjeta';
import { partidosStats } from '@/torneo/estadisticas';
import { colaActual } from '@/torneo/rey';
import { buscarEquipo, nombreDe } from '@/torneo/tabla';
import { useTorneo } from '@/torneo/TorneoContext';
import { leerMarcador } from '@/torneo/utilidades';
import { alfa, useColores, useEstilos, type Colores, type Forma, type Fuentes } from '@/theme/tema';

const victorias = (n: number) => `${n} ${n === 1 ? 'victoria seguida' : 'victorias seguidas'}`;

export function PartidaRey() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, deshacerUltimoRey } = useTorneo();
  const R = torneo.rey!;
  const cola = colaActual(torneo);
  const [enCancha, retador, ...espera] = cola;
  const jugados = R.pasos.length;
  const nombre = (id: string) => nombreDe(torneo, id);

  const historial = useMemo(
    () => partidosStats(torneo).filter((m) => m.tipo === 'Gana sigue'),
    [torneo],
  );

  if (!enCancha || !retador) {
    return <Text style={estilos.vacio}>Hacen falta al menos 2 jugadores para jugar «el que gana sigue».</Text>;
  }

  return (
    <View>
      {/* key: el marcador vuelve a 0 - 0 después de cada partido */}
      <TarjetaEnCancha key={jugados} enCancha={enCancha} retador={retador} numero={jugados + 1} racha={R.racha} />

      <View style={estilos.panel}>
        <Text style={estilos.rotulo}>En la fila</Text>
        {espera.length ? (
          <View style={estilos.fila}>
            {espera.map((id, i) => (
              <View key={id} style={estilos.chip}>
                <Text style={estilos.chipNumero}>{i + 1}</Text>
                <Text style={estilos.chipNombre} numberOfLines={1}>
                  {nombre(id)}
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text style={estilos.nota}>Nadie más espera: juegan siempre estos dos.</Text>
        )}

        <Text style={[estilos.rotulo, estilos.separado]}>Récord</Text>
        <Text style={estilos.record}>
          {R.record ? (
            <>
              <Text style={estilos.recordNombre}>{R.record.nombre}</Text> · {victorias(R.record.n)}
            </>
          ) : (
            'Todavía nadie gana un partido.'
          )}
        </Text>
      </View>

      {jugados > 0 && (
        <Boton titulo="Deshacer último partido" variante="peligro" onPress={deshacerUltimoRey} estilo={estilos.deshacer} />
      )}

      {historial.length > 0 && (
        <>
          <Subtitulo texto={`Partidos jugados · ${historial.length}`} />
          <Historial partidos={historial} nombre={nombre} />
        </>
      )}
    </View>
  );
}

/** Tarjeta con el marcador del partido en cancha. */
function TarjetaEnCancha({
  enCancha,
  retador,
  numero,
  racha,
}: {
  enCancha: string;
  retador: string;
  numero: number;
  racha: number;
}) {
  const estilos = useEstilos(crearEstilos);
  const colores = useColores();
  const { torneo, guardarResultadoRey } = useTorneo();
  const [gl, setGl] = useState('0');
  const [gv, setGv] = useState('0');
  const [pl, setPl] = useState('');
  const [pv, setPv] = useState('');
  const local = buscarEquipo(torneo, enCancha);
  const visita = buscarEquipo(torneo, retador);

  // Si el marcador está empatado, se definen por penales en el mismo partido
  const golesL = leerMarcador(gl);
  const empate = !Number.isNaN(golesL) && golesL === leerMarcador(gv);

  const guardar = () =>
    guardarResultadoRey(
      leerMarcador(gl),
      leerMarcador(gv),
      empate ? leerMarcador(pl) : undefined,
      empate ? leerMarcador(pv) : undefined,
    );

  /** Casilla chica para los penales (solo números). */
  const campoPenal = (valor: string, cambiar: (t: string) => void, de: string) => (
    <TextInput
      value={valor}
      onChangeText={(t) => cambiar(t.replace(/[^0-9]/g, '').slice(0, 2))}
      keyboardType="number-pad"
      returnKeyType="done"
      selectTextOnFocus
      placeholder="-"
      placeholderTextColor={alfa(colores.oro, '88')}
      accessibilityLabel={`Penales de ${de}`}
      onSubmitEditing={guardar}
      style={estilos.penal}
    />
  );

  return (
    <View style={estilos.tarjeta}>
      <View style={estilos.etiqueta}>
        <Text style={estilos.etiquetaTexto}>{`EL QUE GANA SIGUE · PARTIDO ${numero}`}</Text>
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

      {empate && (
        <View style={estilos.penales}>
          <Text style={estilos.penalesTexto}>Empate · se define por penales</Text>
          <View style={estilos.penalesCampos}>
            <Text style={estilos.penalesNombre} numberOfLines={1}>
              {local?.nombre}
            </Text>
            {campoPenal(pl, setPl, local?.nombre ?? '')}
            <Text style={estilos.penalesTexto}>-</Text>
            {campoPenal(pv, setPv, visita?.nombre ?? '')}
            <Text style={[estilos.penalesNombre, estilos.derecha]} numberOfLines={1}>
              {visita?.nombre}
            </Text>
          </View>
        </View>
      )}

      <View style={estilos.acciones}>
        <Text style={estilos.nota}>
          {racha > 0
            ? `${local?.nombre} está en cancha con ${victorias(racha)}. Entra ${visita?.nombre}.`
            : `${local?.nombre} defiende la cancha. Entra ${visita?.nombre}.`}
        </Text>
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
    backgroundColor: colores.lima,
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginBottom: 14,
    borderRadius: forma.suave(8),
    transform: [{ skewX: fuentes.inclinado ? '-12deg' : '0deg' }],
  },
  etiquetaTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: fuentes.inclinado ? 1 : 0,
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
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, flexShrink: 1 },
  panel: {
    marginTop: 14,
    padding: 14,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(12),
  },
  rotulo: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: fuentes.inclinado ? 1 : 0,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
    marginBottom: 8,
  },
  separado: { marginTop: 14 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    maxWidth: 200,
    paddingVertical: 5,
    paddingHorizontal: 10,
    backgroundColor: alfa(colores.contraste, '0a'),
    borderWidth: 1,
    borderColor: colores.linea,
    borderRadius: forma.suave(8),
  },
  chipNumero: { fontFamily: fuentes.condensadaNegra, fontSize: 13, color: colores.cian },
  chipNombre: {
    flexShrink: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  record: { fontFamily: fuentes.texto, fontSize: 15, color: colores.tinta },
  recordNombre: { fontFamily: fuentes.condensadaNegra, color: colores.oro, textTransform: fuentes.mayusculas },
  deshacer: { marginTop: 12, alignSelf: 'flex-start' },
  // Fila de penales (mismos colores oro que en la eliminatoria)
  penales: {
    gap: 8,
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: alfa(colores.oro, '14'),
    borderWidth: 1,
    borderColor: alfa(colores.oro, '40'),
    borderRadius: forma.suave(10),
  },
  penalesCampos: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  penalesTexto: {
    fontFamily: fuentes.condensadaSemi,
    fontSize: 14,
    letterSpacing: fuentes.inclinado ? 0.5 : 0,
    color: colores.oro,
    textTransform: fuentes.mayusculas,
  },
  penalesNombre: {
    flex: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  derecha: { textAlign: 'right' },
  penal: {
    width: 52,
    height: 44,
    padding: 0,
    textAlign: 'center',
    fontFamily: fuentes.condensadaNegra,
    fontSize: 22,
    color: colores.tinta,
    backgroundColor: colores.fondo,
    borderWidth: 1,
    borderColor: alfa(colores.oro, '66'),
    borderRadius: forma.suave(8),
  },
});
