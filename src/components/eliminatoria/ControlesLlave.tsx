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
import { useTextos } from '@/idioma/idioma';

export function ControlesLlave() {
  const estilos = useEstilos(crearEstilos);
  const { torneo, generarLlave } = useTorneo();
  const tx = useTextos();
  const n = torneo.equipos.length;
  const disponibles = FORMATOS.filter((s) => s <= n);

  const [elegido, setElegido] = useState<Llave['size'] | null>(null);
  const [modo, setModo] = useState<'tabla' | 'azar'>('tabla');
  const [confirmar, setConfirmar] = useState(false);

  // Si el formato elegido ya no alcanza (se borraron equipos), usamos el mayor posible
  const size = disponibles.some((s) => s === elegido) ? elegido : (disponibles[0] ?? null);

  const generar = () => {
    setConfirmar(false);
    if (size) generarLlave(size, modo);
  };

  const info = !size
    ? tx.copa.necesitas
    : n > size
      ? tx.copa.entranPrimeros(size, n)
      : tx.copa.entranTodos(size);

  return (
    <View>
      <View style={estilos.caja}>
        <View>
          <Rotulo texto={tx.copa.formato} />
          <Selector
            opciones={disponibles.map((s) => ({ valor: s, etiqueta: tx.copa.formatos[s] }))}
            valor={size}
            alCambiar={setElegido}
            marcador={tx.copa.minimo}
            etiqueta={tx.copa.formato}
            deshabilitado={!size}
          />
        </View>
        <View>
          <Rotulo texto={tx.copa.cruces} />
          <Opciones
            valor={modo}
            alCambiar={setModo}
            opciones={[
              { valor: 'tabla', etiqueta: tx.copa.segunTabla },
              { valor: 'azar', etiqueta: tx.copa.sorteo },
            ]}
          />
        </View>
        <Boton
          titulo={tx.copa.generar}
          deshabilitado={!size}
          onPress={() => (torneo.llave ? setConfirmar(true) : generar())}
        />
      </View>

      <Confirmacion
        visible={confirmar}
        mensaje={tx.copa.reemplazar}
        textoSi={tx.copa.siReemplazar}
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
