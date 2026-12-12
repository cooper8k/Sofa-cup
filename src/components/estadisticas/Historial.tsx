/**
 * Historial de partidos (el más reciente primero).
 *
 * Para no cargar todo de una, muestra los primeros 10 y un botón
 * "Ver más" que agrega 10 más cada vez. Si se pasa `desde` (id de un
 * jugador), cada fila lleva un cuadrito G / E / P con su resultado.
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { lado, type PartidoStats, type Resultado } from '@/torneo/estadisticas';
import { alfa, useEstilos, type Colores, type Forma, type Fuentes } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

/** Partidos que se muestran al inicio y que se agregan con cada "Ver más". */
const POR_PAGINA = 10;

type Props = {
  partidos: PartidoStats[];
  nombre: (id: string) => string;
  /** Jugador desde cuyo lado se marca el resultado (opcional). */
  desde?: string;
};

export function Historial({ partidos, nombre, desde }: Props) {
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  const [visibles, setVisibles] = useState(POR_PAGINA);

  const recientes = [...partidos].reverse();
  const mostrados = recientes.slice(0, visibles);
  const faltan = recientes.length - mostrados.length;

  return (
    <View>
      <Text style={estilos.seccion}>
        {tx.stats.historial} <Text style={estilos.cuenta}>({recientes.length})</Text>
      </Text>

      {mostrados.map((m, i) => {
        let r: Resultado | null = null;
        if (desde) {
          r = lado(m, desde).r;
        }
        return (
          <View key={i} style={estilos.partido}>
            {r && (
              <View
                style={[estilos.cuadro, estilos[`cuadro${r}`]]}
                accessible
                accessibilityLabel={tx.stats.resultado[r]}>
                <Text style={[estilos.cuadroTexto, estilos[`texto${r}`]]}>{tx.stats.letra[r]}</Text>
              </View>
            )}
            <Text style={[estilos.equipo, estilos.derecha, m.res > 0 && estilos.gano]} numberOfLines={1}>
              {nombre(m.a)}
            </Text>
            <View style={estilos.resultado}>
              <Text style={estilos.resultadoTexto}>{`${m.ga} - ${m.gb}`}</Text>
              {m.pen ? <Text style={estilos.penales}>{tx.comun.penales(m.pen)}</Text> : null}
            </View>
            <Text style={[estilos.equipo, m.res < 0 && estilos.gano]} numberOfLines={1}>
              {nombre(m.b)}
            </Text>
            {/* Solo se marca de dónde viene si es eliminatoria o "el que gana sigue" */}
            {(m.tipo === 'Eliminatoria' || m.tipo === 'Gana sigue') && (
              <Text style={estilos.tipo}>{tx.stats.tipo[m.tipo]}</Text>
            )}
          </View>
        );
      })}

      {faltan > 0 && (
        <Boton
          titulo={tx.stats.verMas(faltan)}
          variante="fantasma"
          onPress={() => setVisibles((v) => v + POR_PAGINA)}
          estilo={estilos.verMas}
        />
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  seccion: {
    marginTop: 18,
    marginBottom: 4,
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: fuentes.inclinado ? 1 : 0,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
  },
  cuenta: { fontFamily: fuentes.texto },
  partido: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: alfa(colores.contraste, '0f'),
  },
  cuadro: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: forma.suave(4),
    transform: [{ skewX: fuentes.inclinado ? '-10deg' : '0deg' }],
  },
  cuadroG: { backgroundColor: colores.cian },
  cuadroE: { backgroundColor: alfa(colores.contraste, '40') },
  cuadroP: { backgroundColor: colores.magenta },
  cuadroTexto: { fontFamily: fuentes.condensada, fontSize: 12 },
  textoG: { color: colores.golTexto },
  textoE: { color: colores.tinta },
  textoP: { color: colores.blanco },
  equipo: {
    flex: 1,
    fontFamily: fuentes.condensadaSemi,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  derecha: { textAlign: 'right' },
  gano: { color: colores.lima },
  resultado: {
    minWidth: 62,
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 2,
    backgroundColor: forma.redondeada ? colores.fondo : colores.textoSobreAcento,
    borderWidth: 1,
    borderColor: colores.linea,
    borderRadius: forma.suave(8),
  },
  resultadoTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 18,
    color: colores.tinta,
  },
  penales: { fontFamily: fuentes.textoSemi, fontSize: 11, color: colores.apagado },
  tipo: { fontFamily: fuentes.texto, fontSize: 11, color: colores.apagado, width: 62, textAlign: 'right' },
  verMas: { marginTop: 12 },
});
