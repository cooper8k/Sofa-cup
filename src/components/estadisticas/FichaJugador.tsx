/**
 * Ficha de un jugador: se elige en un selector y muestra sus números
 * (partidos, % de victorias, promedios), rachas, mayor goleada, peor
 * derrota, su "cliente favorito", "su papá" y al final su historial de
 * partidos (de 10 en 10, con "Ver más").
 */
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Rotulo } from '@/components/ui/Opciones';
import { Selector } from '@/components/ui/Selector';
import {
  NOMBRE_RESULTADO,
  decimal,
  porcentaje,
  statsDe,
  type PartidoStats,
  type StatsJugador,
} from '@/torneo/estadisticas';
import type { Equipo } from '@/torneo/tipos';
import { useEstilos, type Colores, type Fuentes } from '@/theme/tema';

import { Historial } from './Historial';
import { Cifra, Cifras, Datos, UltimosResultados, Vacio } from './piezas';

const veces = (n: number) => `${n} ${n === 1 ? 'vez' : 'veces'}`;
const partidos1 = (n: number) => `${n} ${n === 1 ? 'partido' : 'partidos'}`;

function textoRacha(s: StatsJugador): string {
  if (!s.racha) return '—';
  const { r, n } = s.racha;
  const nombre = NOMBRE_RESULTADO[r] + (n > 1 ? 's' : '');
  const seguida = (r === 'E' ? 'seguido' : 'seguida') + (n > 1 ? 's' : '');
  return `${n} ${nombre} ${seguida}`;
}

export function FichaJugador({ equipos, partidos }: { equipos: Equipo[]; partidos: PartidoStats[] }) {
  const estilos = useEstilos(crearEstilos);
  const [elegido, setElegido] = useState<string | null>(null);

  // Si no hay nadie elegido (o se borró), el que más partidos jugó
  const id = equipos.some((e) => e.id === elegido)
    ? elegido!
    : [...equipos].sort((a, b) => statsDe(b.id, partidos).pj - statsDe(a.id, partidos).pj)[0].id;
  const jugador = equipos.find((e) => e.id === id)!;
  const s = statsDe(id, partidos);
  const nombre = (rid: string) => equipos.find((e) => e.id === rid)?.nombre ?? '(eliminado)';
  const opciones = [...equipos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es'))
    .map((e) => ({ valor: e.id, etiqueta: e.nombre }));
  const dif = s.gf - s.gc;

  return (
    <View>
      <View style={estilos.selector}>
        <Rotulo texto="Jugador" />
        <Selector etiqueta="Jugador" marcador="Elige un jugador" opciones={opciones} valor={id} alCambiar={setElegido} />
      </View>

      {s.pj === 0 ? (
        <Vacio texto={`${jugador.nombre} todavía no juega partidos.`} />
      ) : (
        <>
          <View style={estilos.cabecera}>
            <View style={estilos.quien}>
              <Text style={estilos.nombre} accessibilityRole="header">
                {jugador.nombre}
              </Text>
              {jugador.club ? <Text style={estilos.club}>{jugador.club}</Text> : null}
            </View>
            <UltimosResultados res={s.res} />
          </View>

          <Cifras>
            <Cifra valor={s.pj} rotulo="Partidos" />
            <Cifra valor={`${s.g}-${s.e}-${s.p}`} rotulo="Gan · Emp · Perd" />
            <Cifra valor={porcentaje(s.pv)} rotulo="Victorias" destacada />
            <Cifra valor={decimal(s.gfp)} rotulo="Goles por partido" />
            <Cifra valor={decimal(s.gcp)} rotulo="Recibe por partido" />
            <Cifra valor={dif > 0 ? `+${dif}` : dif} rotulo="Diferencia total" />
          </Cifras>

          <Datos
            filas={[
              // Un dato por línea
              ['Goles totales', `A favor: ${s.gf}\nEn contra: ${s.gc}`],
              ['Promedio de goles por partido', `A favor: ${decimal(s.gfp)}\nEn contra: ${decimal(s.gcp)}`],
              // Invicto = partidos seguidos sin perder (empates incluidos), desde 2
              [
                'Invicto (partidos seguidos sin perder)',
                `Actual: ${s.rachaInvicta ? partidos1(s.rachaInvicta) : 'sin invicto'}\nMejor: ${
                  s.mejorInvicta ? partidos1(s.mejorInvicta) : 'sin invicto'
                }`,
              ],
              ['Vallas invictas', `${s.cs} ${s.cs === 1 ? 'partido' : 'partidos'} sin recibir goles`],
              ['Racha actual', textoRacha(s)],
              [
                'Mejor racha',
                s.mejorRacha
                  ? `${s.mejorRacha} ${s.mejorRacha > 1 ? 'victorias seguidas' : 'victoria seguida'}`
                  : 'Sin victorias aún',
              ],
              ['Mayor goleada', s.mejor ? `${s.mejor.yo}-${s.mejor.el} a ${nombre(s.mejor.riv)}` : '—'],
              ['Peor derrota', s.peor ? `${s.peor.yo}-${s.peor.el} contra ${nombre(s.peor.riv)}` : 'Nunca ha perdido'],
              [
                'Su cliente favorito',
                s.favorito ? `${nombre(s.favorito.id)} (le ganó ${veces(s.favorito.veces)})` : '—',
              ],
              ['Su papá', s.papa ? `${nombre(s.papa.id)} (perdió ${veces(s.papa.veces)})` : 'Nadie todavía'],
            ]}
          />

          {/* Todos sus partidos, de 10 en 10. key: al cambiar de jugador vuelve a los primeros 10 */}
          <Historial
            key={id}
            partidos={partidos.filter((m) => m.a === id || m.b === id)}
            nombre={nombre}
            desde={id}
          />
        </>
      )}
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes) => StyleSheet.create({
  selector: { maxWidth: 360, marginBottom: 16 },
  cabecera: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 12,
  },
  quien: { flexShrink: 1 },
  nombre: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 32,
    lineHeight: 36,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
    paddingRight: 6, // espacio para la cursiva simulada
  },
  club: { fontFamily: fuentes.textoSemi, fontSize: 14, color: colores.cian },
});
