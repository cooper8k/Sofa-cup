/**
 * Controles de la pestaña Fixture: formato (solo ida, ida y vuelta o
 * "el que gana sigue"), si la tabla arranca de cero, y el botón para
 * empezar. Pide confirmación si ya hay un fixture, una partida de "el que gana sigue" o partidos sumados.
 */
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { Opciones, Rotulo } from '@/components/ui/Opciones';
import { useTorneo } from '@/torneo/TorneoContext';
import { useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

type Modo = 'ida' | 'vuelta' | 'rey';

export function ControlesFixture() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo, generarFixture, iniciarRey } = useTorneo();
  // Arranca en el formato que se está jugando
  const [modo, setModo] = useState<Modo>(torneo.rey ? 'rey' : torneo.fixture?.vuelta ? 'vuelta' : 'ida');
  const [desdeCero, setDesdeCero] = useState(true);
  const [confirmar, setConfirmar] = useState(false);

  const esRey = modo === 'rey';
  const pocos = torneo.equipos.length < 2;
  const generar = () => {
    setConfirmar(false);
    if (esRey) iniciarRey(desdeCero);
    else generarFixture(modo === 'vuelta', desdeCero);
  };
  const alTocar = () => {
    // Si no hay nada que perder, se genera directo
    if (!torneo.fixture && !torneo.rey && !torneo.partidos.length) generar();
    else setConfirmar(true);
  };

  const queSeReemplaza = torneo.rey ? 'la partida de «el que gana sigue»' : 'el fixture';

  return (
    <View>
      <View style={estilos.caja}>
        <View>
          <Rotulo texto="Formato" />
          <Opciones
            valor={modo}
            alCambiar={setModo}
            opciones={[
              { valor: 'ida', etiqueta: 'Solo ida' },
              { valor: 'vuelta', etiqueta: 'Ida y vuelta' },
              { valor: 'rey', etiqueta: 'El que gana sigue' },
            ]}
          />
        </View>

        {esRey && (
          <Text style={estilos.ayuda}>
            El ganador se queda en cancha y el que pierde va al final de la fila. Si empatan, se definen por
            penales en el mismo partido. Se juega sin fin: tú decides cuándo parar.
          </Text>
        )}

        <View style={estilos.interruptor}>
          <Switch
            value={desdeCero}
            onValueChange={setDesdeCero}
            trackColor={{ true: colores.lima, false: colores.linea }}
            thumbColor={colores.tinta}
            accessibilityLabel="Empezar la tabla de cero"
          />
          <Text style={estilos.textoInterruptor}>Empezar la tabla de cero</Text>
        </View>

        <Boton titulo={esRey ? 'Empezar a jugar' : 'Generar fixture'} onPress={alTocar} deshabilitado={pocos} />
      </View>

      <Confirmacion
        visible={confirmar}
        mensaje={
          desdeCero
            ? `Se reemplaza ${queSeReemplaza} y la tabla vuelve a 0 (se borran los partidos sumados). ¿Seguir?`
            : `Se reemplaza ${queSeReemplaza}; la tabla y los partidos ya sumados se mantienen. ¿Seguir?`
        }
        textoSi={esRey ? 'Sí, empezar' : 'Sí, generar'}
        alConfirmar={generar}
        alCancelar={() => setConfirmar(false)}
      />
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  caja: {
    gap: 14,
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 16,
    ...forma.esquinas(16),
  },
  ayuda: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 13, marginTop: -4 },
  interruptor: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  textoInterruptor: { color: colores.tinta, fontFamily: fuentes.texto, fontSize: 15, flexShrink: 1 },
});
