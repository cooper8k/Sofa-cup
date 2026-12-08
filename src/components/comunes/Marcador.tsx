/**
 * Fila "LOCAL  [0] VS [0]  VISITA" estilo transmisión de TV.
 *
 * Es solo presentación: los lados (`izquierda` / `derecha`) pueden ser un
 * selector de equipo o el nombre fijo de un jugador, según la pantalla.
 * En pantallas angostas pasa a dos filas.
 */
import type { ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { CampoGol } from '@/components/ui/CampoNumero';
import { colores, fuentes } from '@/theme/tema';

type Props = {
  izquierda: ReactNode;
  derecha: ReactNode;
  golesLocal: string;
  golesVisita: string;
  alCambiarLocal: (t: string) => void;
  alCambiarVisita: (t: string) => void;
  nombreLocal: string;
  nombreVisita: string;
  alEnviar?: () => void;
};

export function Marcador(p: Props) {
  const { width } = useWindowDimensions();
  const angosto = width < 600;

  const golL = (
    <CampoGol
      valor={p.golesLocal}
      onChange={p.alCambiarLocal}
      etiqueta={`Goles de ${p.nombreLocal}`}
      onSubmit={p.alEnviar}
      compacto={angosto}
    />
  );
  const golV = (
    <CampoGol
      valor={p.golesVisita}
      onChange={p.alCambiarVisita}
      etiqueta={`Goles de ${p.nombreVisita}`}
      onSubmit={p.alEnviar}
      compacto={angosto}
    />
  );

  if (angosto) {
    // Móvil (compacto): local + goles / ── VS ── / visita + goles
    // El VS va como separador fino para que la tarjeta entre sin hacer scroll.
    return (
      <View style={[estilos.caja, estilos.cajaCompacta]}>
        <View style={estilos.fila}>
          <View style={estilos.lado}>{p.izquierda}</View>
          {golL}
        </View>
        <View style={estilos.separador}>
          <View style={estilos.rayita} />
          <Text style={[estilos.vs, estilos.vsCompacto]}>VS</Text>
          <View style={estilos.rayita} />
        </View>
        <View style={estilos.fila}>
          <View style={estilos.lado}>{p.derecha}</View>
          {golV}
        </View>
      </View>
    );
  }

  // Tablet / web ancho: todo en una fila
  return (
    <View style={[estilos.caja, estilos.fila]}>
      <View style={estilos.lado}>{p.izquierda}</View>
      {golL}
      <Text style={estilos.vs}>VS</Text>
      {golV}
      <View style={estilos.lado}>{p.derecha}</View>
    </View>
  );
}

/** Nombre grande de un jugador (con su club debajo) para un lado del marcador. */
export function NombreJugador({
  nombre,
  club,
  alinear = 'left',
}: {
  nombre: string;
  club?: string;
  alinear?: 'left' | 'right';
}) {
  return (
    <View>
      <Text style={[estilos.nombre, { textAlign: alinear }]}>{nombre}</Text>
      {club ? <Text style={[estilos.club, { textAlign: alinear }]}>{club}</Text> : null}
    </View>
  );
}

const estilos = StyleSheet.create({
  caja: {
    backgroundColor: '#0b1430',
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 14,
    gap: 10,
  },
  cajaCompacta: { padding: 10, gap: 4 },
  fila: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  lado: { flex: 1 },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  rayita: { flex: 1, height: 1, backgroundColor: colores.linea },
  vsCompacto: { fontSize: 18, lineHeight: 22, textShadowRadius: 8, paddingRight: 4 },
  vs: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 26,
    color: colores.lima,
    textShadowColor: '#c6ff3d88',
    textShadowRadius: 12,
  },
  nombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 28,
    lineHeight: 30,
    color: colores.tinta,
    textTransform: 'uppercase',
  },
  club: { fontFamily: fuentes.texto, fontSize: 14, color: colores.cian },
});
