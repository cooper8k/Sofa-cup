/**
 * "Agregar partido": eliges local y visita, escribes el marcador y se suma
 * a la tabla. Los partidos anotados así se ven en "Resultados manuales".
 */
import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { Marcador } from '@/components/comunes/Marcador';
import { Boton } from '@/components/ui/Boton';
import { Selector } from '@/components/ui/Selector';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { nombreDe } from '@/torneo/tabla';
import { useTorneo } from '@/torneo/TorneoContext';
import { leerMarcador } from '@/torneo/utilidades';

export function NuevoPartido() {
  const { torneo, agregarPartido } = useTorneo();
  const [local, setLocal] = useState<string | null>(null);
  const [visita, setVisita] = useState<string | null>(null);
  const [gl, setGl] = useState('0');
  const [gv, setGv] = useState('0');

  // Equipos en orden alfabético para los selectores
  const opciones = [...torneo.equipos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((e) => ({ valor: e.id, etiqueta: e.nombre }));

  // Si se eliminó un equipo elegido, el selector vuelve a vacío
  const localValido = opciones.some((o) => o.valor === local) ? local : null;
  const visitaValida = opciones.some((o) => o.valor === visita) ? visita : null;

  const sumar = () => {
    const ok = agregarPartido(localValido ?? '', visitaValida ?? '', leerMarcador(gl), leerMarcador(gv));
    if (ok) {
      setLocal(null);
      setVisita(null);
      setGl('0');
      setGv('0');
    }
  };

  const manuales = torneo.partidos.filter((m) => !m.fx).length;

  return (
    <Tarjeta titulo="Agregar partido" estilo={estilos.tarjeta}>
      <Marcador
        izquierda={
          <Selector opciones={opciones} valor={localValido} alCambiar={setLocal} marcador="Local…" etiqueta="Equipo local" />
        }
        derecha={
          <Selector opciones={opciones} valor={visitaValida} alCambiar={setVisita} marcador="Visita…" etiqueta="Equipo visitante" />
        }
        golesLocal={gl}
        golesVisita={gv}
        alCambiarLocal={setGl}
        alCambiarVisita={setGv}
        nombreLocal={localValido ? nombreDe(torneo, localValido) : 'local'}
        nombreVisita={visitaValida ? nombreDe(torneo, visitaValida) : 'visita'}
      />

      <View style={estilos.pie}>
        <Boton titulo="Sumar a la tabla" onPress={sumar} />
      </View>

      {manuales > 0 && (
        <Boton
          titulo={`Ver resultados manuales (${manuales})`}
          variante="contorno"
          onPress={() => router.push({ pathname: '/resultados', params: { modo: 'manual' } })}
          estilo={estilos.ver}
        />
      )}
    </Tarjeta>
  );
}

const estilos = StyleSheet.create({
  tarjeta: { marginTop: 28 },
  pie: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 14 },
  ver: { marginTop: 14 },
});
