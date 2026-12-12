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

export function ListaJugadores() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, eliminarEquipo } = useTorneo();
  const tabla = useTablaOrdenada();
  const [porBorrar, setPorBorrar] = useState<string | null>(null);

  if (!torneo.equipos.length) {
    return (
      <Text style={estilos.vacio}>
        Todavía no hay jugadores. Escribe el nombre (y su club, si quieres) arriba y toca «+ Agregar».
      </Text>
    );
  }

  // Puesto en la tabla de cada jugador, para mostrarlo en su tarjeta
  const posicion = new Map(tabla.map((e, i) => [e.id, i + 1]));
  const alfabetico = [...torneo.equipos].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'));
  const jugadorPorBorrar = torneo.equipos.find((e) => e.id === porBorrar);

  return (
    <View>
      <Subtitulo texto={`Plantel (${torneo.equipos.length})`} />
      <Text style={estilos.ayuda}>Toca un nombre o un club para editarlo.</Text>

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
              mensaje={`¿Eliminar a "${jugadorPorBorrar?.nombre}" del torneo? Los partidos que ya jugó siguen contando para sus rivales.`}
              textoSi="Sí, eliminar"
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
