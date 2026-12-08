/**
 * Controles para generar el fixture: formato (ida / ida y vuelta), si la
 * tabla arranca de cero, y el botón "Generar". Pide confirmación si ya hay
 * un fixture o partidos sumados.
 */
import { useState } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { Opciones, Rotulo } from '@/components/ui/Opciones';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

export function ControlesFixture() {
  const { torneo, generarFixture } = useTorneo();
  const [modo, setModo] = useState<'ida' | 'vuelta'>('ida');
  const [desdeCero, setDesdeCero] = useState(true);
  const [confirmar, setConfirmar] = useState(false);

  const pocos = torneo.equipos.length < 2;
  const generar = () => {
    setConfirmar(false);
    generarFixture(modo === 'vuelta', desdeCero);
  };
  const alTocar = () => {
    // Si no hay nada que perder, se genera directo
    if (!torneo.fixture && !torneo.partidos.length) generar();
    else setConfirmar(true);
  };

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
            ]}
          />
        </View>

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

        <Boton titulo="Generar fixture" onPress={alTocar} deshabilitado={pocos} />
      </View>

      <Confirmacion
        visible={confirmar}
        mensaje={
          desdeCero
            ? 'Se reemplaza el fixture y la tabla vuelve a 0 (se borran los partidos sumados). ¿Seguir?'
            : 'Se reemplaza el fixture; la tabla y los partidos ya sumados se mantienen. ¿Seguir?'
        }
        textoSi="Sí, generar"
        alConfirmar={generar}
        alCancelar={() => setConfirmar(false)}
      />
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    gap: 14,
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 16,
    borderTopLeftRadius: 16,
    borderBottomRightRadius: 16,
  },
  interruptor: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 },
  textoInterruptor: { color: colores.tinta, fontFamily: fuentes.texto, fontSize: 15, flexShrink: 1 },
});
