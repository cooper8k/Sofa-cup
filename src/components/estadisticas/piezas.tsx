/**
 * Piezas pequeñas de la pestaña Estadísticas:
 *  - Kpi:              tarjeta "Más goleador · Nombre · 2,5 goles por partido"
 *  - Cifra:            número grande con su rótulo (ficha del jugador)
 *  - Datos:            lista de pares rótulo / valor dentro de un panel
 *  - UltimosResultados: los últimos 5 resultados como cuadritos G / E / P
 *  - BarraPorcentaje:  barrita de % de victorias
 *  - Vacio:            mensaje cuando no hay nada que mostrar
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { type Resultado } from '@/torneo/estadisticas';
import { alfa, useEstilos, type Colores, type Forma, type Fuentes } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export function Kpi({ rotulo, nombre, detalle }: { rotulo: string; nombre: string; detalle: string }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.kpi} accessible accessibilityLabel={`${rotulo}: ${nombre}, ${detalle}`}>
      <Text style={estilos.rotulo}>{rotulo}</Text>
      <Text style={estilos.kpiNombre} numberOfLines={2}>
        {nombre}
      </Text>
      <Text style={estilos.detalle}>{detalle}</Text>
    </View>
  );
}

export function Cifra({ valor, rotulo, destacada }: { valor: string | number; rotulo: string; destacada?: boolean }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.cifra} accessible accessibilityLabel={`${rotulo}: ${valor}`}>
      <Text style={[estilos.cifraValor, destacada && estilos.acento]} numberOfLines={1} adjustsFontSizeToFit>
        {valor}
      </Text>
      <Text style={estilos.detalle}>{rotulo}</Text>
    </View>
  );
}

/** Rejilla de cifras: dos o tres por fila según el ancho. */
export function Cifras({ children }: { children: ReactNode }) {
  const estilos = useEstilos(crearEstilos);
  return <View style={estilos.rejilla}>{children}</View>;
}

export function Datos({ filas }: { filas: [string, string][] }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.datos}>
      {filas.map(([rotulo, valor], i) => (
        <View key={rotulo} style={[estilos.dato, i > 0 && estilos.datoSeparado]} accessible>
          <Text style={estilos.rotulo}>{rotulo}</Text>
          <Text style={estilos.datoValor}>{valor}</Text>
        </View>
      ))}
    </View>
  );
}

/** `compacto`: cuadritos más chicos, para la tabla de posiciones. */
export function UltimosResultados({ res, compacto = false }: { res: Resultado[]; compacto?: boolean }) {
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  const ultimos = res.slice(-5);
  const etiqueta = ultimos.length ? ultimos.map((r) => tx.stats.resultado[r]).join(', ') : tx.stats.ninguno;
  if (!ultimos.length) return <Text style={estilos.detalle}>—</Text>;
  return (
    <View style={[estilos.forma, compacto && estilos.formaCompacta]} accessible accessibilityLabel={tx.stats.ultimos(etiqueta)}>
      {ultimos.map((r, i) => (
        <View key={i} style={[estilos.cuadro, compacto && estilos.cuadroCompacto, estilos[`cuadro${r}`]]}>
          <Text style={[estilos.cuadroTexto, compacto && estilos.cuadroTextoCompacto, estilos[`texto${r}`]]}>
            {tx.stats.letra[r]}
          </Text>
        </View>
      ))}
    </View>
  );
}

export function BarraPorcentaje({ valor }: { valor: number }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.barra}>
      <View style={[estilos.relleno, { width: `${Math.round(valor * 100)}%` }]} />
    </View>
  );
}

export function Vacio({ texto, children }: { texto: string; children?: ReactNode }) {
  const estilos = useEstilos(crearEstilos);
  return (
    <View style={estilos.vacio}>
      <Text style={estilos.vacioTexto}>{texto}</Text>
      {children}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  rotulo: {
    fontFamily: fuentes.condensadaSemi,
    fontSize: 13,
    letterSpacing: fuentes.inclinado ? 1 : 0,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
  },
  detalle: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado },
  acento: { color: colores.lima },

  kpi: {
    flexGrow: 1,
    flexBasis: 150,
    gap: 2,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(12),
  },
  kpiNombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 22,
    lineHeight: 26,
    color: colores.lima,
    textTransform: fuentes.mayusculas,
    paddingRight: 4, // espacio para la cursiva simulada
  },

  rejilla: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  cifra: {
    flexGrow: 1,
    flexBasis: 140,
    gap: 2,
    padding: 14,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    ...forma.esquinas(12),
  },
  cifraValor: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 30,
    lineHeight: 34,
    color: colores.tinta,
    fontVariant: ['tabular-nums'],
    paddingRight: 4,
  },

  datos: {
    marginTop: 12,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    overflow: 'hidden',
    ...forma.esquinas(12),
  },
  dato: { paddingVertical: 12, paddingHorizontal: 14, gap: 2 },
  datoSeparado: { borderTopWidth: 1, borderTopColor: colores.linea },
  datoValor: { fontFamily: fuentes.textoSemi, fontSize: 16, color: colores.tinta },

  forma: { flexDirection: 'row', gap: 3 },
  cuadro: {
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: forma.suave(4),
    transform: [{ skewX: fuentes.inclinado ? '-10deg' : '0deg' }],
  },
  formaCompacta: { gap: 2 },
  cuadroCompacto: { width: 13, height: 15 },
  cuadroTextoCompacto: { fontSize: 9 },
  cuadroG: { backgroundColor: colores.cian },
  cuadroE: { backgroundColor: alfa(colores.contraste, '40') },
  cuadroP: { backgroundColor: colores.magenta },
  cuadroTexto: { fontFamily: fuentes.condensada, fontSize: 12 },
  textoG: { color: colores.golTexto },
  textoE: { color: colores.tinta },
  textoP: { color: colores.blanco },

  barra: {
    width: 54,
    height: 5,
    marginBottom: 4,
    overflow: 'hidden',
    borderRadius: forma.suave(3),
    backgroundColor: alfa(colores.contraste, '1a'),
  },
  relleno: { height: '100%', backgroundColor: colores.lima },

  vacio: { alignItems: 'center', gap: 14, paddingVertical: 36, paddingHorizontal: 20 },
  vacioTexto: {
    textAlign: 'center',
    color: colores.apagado,
    fontFamily: fuentes.texto,
    fontSize: 15,
  },
});
