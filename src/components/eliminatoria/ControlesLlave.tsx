/**
 * Controles de la eliminatoria: formato (cuántos equipos entran), cómo se
 * arman los cruces (por la tabla o por sorteo) y "Generar llaves".
 * Solo se ofrecen los formatos para los que alcanzan los equipos.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { Opciones, Rotulo } from '@/components/ui/Opciones';
import { Selector } from '@/components/ui/Selector';
import { FORMATOS } from '@/torneo/eliminatoria';
import type { Llave } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

export function ControlesLlave() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, generarLlave } = useTorneo();
  const n = torneo.equipos.length;
  const disponibles = FORMATOS.filter(([s]) => s <= n);

  const [elegido, setElegido] = useState<Llave['size'] | null>(null);
  const [modo, setModo] = useState<'tabla' | 'azar'>('tabla');
  const [confirmar, setConfirmar] = useState(false);

  // Si el formato elegido ya no alcanza (se borraron equipos), usamos el mayor posible
  const size = disponibles.some(([s]) => s === elegido) ? elegido : (disponibles[0]?.[0] ?? null);

  const generar = () => {
    setConfirmar(false);
    if (size) generarLlave(size, modo);
  };

  const info = !size
    ? 'Necesitas al menos 2 equipos en la Liga para armar una eliminatoria.'
    : n > size
      ? `Entran los ${size} primeros de la tabla (hay ${n} equipos).`
      : `Entran los ${size} equipos.`;

  return (
    <View>
      <View style={estilos.caja}>
        <View>
          <Rotulo texto="Formato" />
          <Selector
            opciones={disponibles.map(([s, t]) => ({ valor: s, etiqueta: t }))}
            valor={size}
            alCambiar={setElegido}
            marcador="Agrega al menos 2 equipos"
            etiqueta="Formato"
            deshabilitado={!size}
          />
        </View>
        <View>
          <Rotulo texto="Cruces" />
          <Opciones
            valor={modo}
            alCambiar={setModo}
            opciones={[
              { valor: 'tabla', etiqueta: 'Según la tabla' },
              { valor: 'azar', etiqueta: 'Sorteo' },
            ]}
          />
        </View>
        <Boton
          titulo="Generar llaves"
          deshabilitado={!size}
          onPress={() => (torneo.llave ? setConfirmar(true) : generar())}
        />
      </View>

      <Confirmacion
        visible={confirmar}
        mensaje="Ya hay una eliminatoria. ¿Reemplazarla?"
        textoSi="Sí, reemplazar"
        alConfirmar={generar}
        alCancelar={() => setConfirmar(false)}
      />

      <Text style={estilos.info}>{info}</Text>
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
  info: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 10 },
});
