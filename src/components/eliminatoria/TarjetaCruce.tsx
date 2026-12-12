/**
 * Un cruce de la llave: dos equipos con sus goles. Si empatan aparece la
 * fila de penales. El ganador se marca en lima y avanza solo a la
 * siguiente ronda.
 */
import { StyleSheet, Text, View } from 'react-native';

import { CampoNumero } from '@/components/ui/CampoNumero';
import { ganador, necesitaPenales } from '@/torneo/eliminatoria';
import type { Cruce } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

type Props = {
  cruce: Cruce;
  ronda: number;
  indice: number;
  esFinal: boolean;
};

export function TarjetaCruce({ cruce: m, ronda, indice, esFinal }: Props) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { editarCruce } = useTorneo();
  const tx = useTextos();
  const gano = ganador(m);
  const listo = !!m.a && !!m.b; // ambos equipos definidos

  /** Fila de un equipo: nombre + goles. */
  const fila = (lado: 'a' | 'b') => {
    const nombre = m[lado];
    const esGanador = !!gano && gano === nombre;
    return (
      <View style={[estilos.equipo, esGanador && estilos.ganador]}>
        <Text
          style={[estilos.nombre, !nombre && estilos.porDefinir, esGanador && { color: colores.lima }]}
          numberOfLines={1}>
          {nombre || tx.comun.porDefinir}
        </Text>
        <CampoNumero
          valor={m[lado === 'a' ? 'ga' : 'gb']}
          deshabilitado={!listo}
          etiqueta={nombre ? tx.comun.golesDe(nombre) : tx.copa.golesPorDefinir}
          alConfirmar={(t) => editarCruce(ronda, indice, lado === 'a' ? 'ga' : 'gb', t)}
          estilo={estilos.gol}
        />
      </View>
    );
  };

  return (
    <View style={[estilos.tarjeta, esFinal && { borderColor: colores.oro }]}>
      {fila('a')}
      <View style={estilos.separador} />
      {fila('b')}

      {necesitaPenales(m) && (
        <View style={estilos.penales}>
          <Text style={estilos.penalesTexto}>{tx.copa.penales}</Text>
          <View style={estilos.penalesCampos}>
            <CampoNumero
              valor={m.pa}
              etiqueta={tx.copa.penalesDe(m.a)}
              alConfirmar={(t) => editarCruce(ronda, indice, 'pa', t)}
              estilo={estilos.penal}
            />
            <Text style={estilos.penalesTexto}>-</Text>
            <CampoNumero
              valor={m.pb}
              etiqueta={tx.copa.penalesDe(m.b)}
              alConfirmar={(t) => editarCruce(ronda, indice, 'pb', t)}
              estilo={estilos.penal}
            />
          </View>
        </View>
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  tarjeta: {
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 8,
    ...forma.esquinas(10),
  },
  equipo: {
    borderRadius: forma.suave(6),
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingLeft: 8,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
  },
  ganador: { borderLeftColor: colores.lima },
  separador: { height: 1, backgroundColor: alfa(colores.contraste, '0f') },
  nombre: {
    flex: 1,
    fontFamily: fuentes.condensada,
    fontSize: 17,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  porDefinir: { color: colores.apagado, fontFamily: fuentes.condensadaSemi, textTransform: 'none' },
  gol: { fontFamily: fuentes.condensadaNegra, fontStyle: fuentes.cursiva, fontSize: 20 },
  penales: {
    borderRadius: forma.suave(6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 6,
    paddingVertical: 6,
    paddingHorizontal: 8,
    backgroundColor: alfa(colores.oro, '14'),
  },
  penalesCampos: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  penalesTexto: {
    fontFamily: fuentes.condensadaSemi,
    fontSize: 14,
    letterSpacing: 0.5,
    color: colores.oro,
    textTransform: fuentes.mayusculas,
  },
  penal: {
    width: 44,
    height: 36,
    borderColor: alfa(colores.oro, '55'),
    backgroundColor: colores.fondo,
    ...forma.esquinas(0),
  },
});
