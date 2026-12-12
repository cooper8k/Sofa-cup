/**
 * Lista de jugadores del torneo abierto (pestaña Jugadores), en orden
 * alfabético. Es el ÚNICO lugar donde se cambian sus datos o se eliminan.
 * Eliminar pide confirmación.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Confirmacion } from '@/components/ui/Confirmacion';
import { Subtitulo } from '@/components/ui/Tarjeta';
import { useTablaOrdenada, useTorneo } from '@/torneo/TorneoContext';
import { useEstilos, type Colores, type Fuentes } from '@/theme/tema';

import { FilaJugador } from './FilaJugador';
import { useTextos } from '@/idioma/idioma';

export function ListaJugadores() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, eliminarEquipo } = useTorneo();
  const tx = useTextos();
  const tabla = useTablaOrdenada();
  const [porBorrar, setPorBorrar] = useState<string | null>(null);

  if (!torneo.equipos.length) {
    return (
      <Text style={estilos.vacio}>
        {tx.jugadores.vacio}
      </Text>
    );
  }

  // Puesto en la tabla de cada jugador, para mostrarlo en su tarjeta
  const posicion = new Map(tabla.map((e, i) => [e.id, i + 1]));
  const alfabetico = [...torneo.equipos].sort((a, b) => a.nombre.localeCompare(b.nombre, tx.orden));
  const jugadorPorBorrar = torneo.equipos.find((e) => e.id === porBorrar);

  return (
    <View>
      <Subtitulo texto={tx.jugadores.plantel(torneo.equipos.length)} />
      <Text style={estilos.ayuda}>{tx.jugadores.ayuda}</Text>

      <View style={estilos.lista}>
        {alfabetico.map((e) => (
          <View key={e.id}>
            <FilaJugador
              equipo={e}
              posicion={posicion.get(e.id) ?? 0}
              alPedirBorrado={() => setPorBorrar(e.id)}
            />
            {/* La confirmación aparece justo debajo del jugador elegido */}
            <Confirmacion
              visible={porBorrar === e.id}
              mensaje={tx.jugadores.confirmar(jugadorPorBorrar?.nombre ?? '')}
              textoSi={tx.jugadores.siEliminar}
              alConfirmar={() => {
                eliminarEquipo(e.id);
                setPorBorrar(null);
              }}
              alCancelar={() => setPorBorrar(null)}
            />
          </View>
        ))}
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  lista: { gap: 8, marginTop: 8 },
  ayuda: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado },
  vacio: {
    padding: 36,
    textAlign: 'center',
    color: colores.apagado,
    fontFamily: fuentes.texto,
    fontSize: 15,
  },
});
