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
import { useTextos } from '@/idioma/idioma';
import type { Textos } from '@/idioma/es';

function textoRacha(s: StatsJugador, tx: Textos): string {
  if (!s.racha) return '—';
  return tx.stats.racha(s.racha.r, s.racha.n);
}

export function FichaJugador({ equipos, partidos }: { equipos: Equipo[]; partidos: PartidoStats[] }) {
  const estilos = useEstilos(crearEstilos);
  const tx = useTextos();
  const [elegido, setElegido] = useState<string | null>(null);

  // Si no hay nadie elegido (o se borró), el que más partidos jugó
  const id = equipos.some((e) => e.id === elegido)
    ? elegido!
    : [...equipos].sort((a, b) => statsDe(b.id, partidos).pj - statsDe(a.id, partidos).pj)[0].id;
  const jugador = equipos.find((e) => e.id === id)!;
  const s = statsDe(id, partidos);
  const nombre = (rid: string) => equipos.find((e) => e.id === rid)?.nombre ?? tx.comun.eliminado;
  const opciones = [...equipos]
    .sort((a, b) => a.nombre.localeCompare(b.nombre, tx.orden))
    .map((e) => ({ valor: e.id, etiqueta: e.nombre }));
  const dif = s.gf - s.gc;

  return (
    <View>
      <View style={estilos.selector}>
        <Rotulo texto={tx.stats.jugador} />
        <Selector etiqueta={tx.stats.jugador} marcador={tx.stats.eligeJugador} opciones={opciones} valor={id} alCambiar={setElegido} />
      </View>

      {s.pj === 0 ? (
        <Vacio texto={tx.stats.sinJugar(jugador.nombre)} />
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
            <Cifra valor={s.pj} rotulo={tx.stats.partidos} />
            <Cifra valor={`${s.g}-${s.e}-${s.p}`} rotulo={tx.stats.gep} />
            <Cifra valor={porcentaje(s.pv)} rotulo={tx.stats.victorias} destacada />
            <Cifra valor={decimal(s.gfp)} rotulo={tx.stats.golesPP} />
            <Cifra valor={decimal(s.gcp)} rotulo={tx.stats.recibePP} />
            <Cifra valor={dif > 0 ? `+${dif}` : dif} rotulo={tx.stats.diferencia} />
          </Cifras>

          <Datos
            filas={[
              // Un dato por línea
              [tx.stats.golesTotales, tx.stats.aFavorEnContra(s.gf, s.gc)],
              [tx.stats.promedio, tx.stats.aFavorEnContra(decimal(s.gfp), decimal(s.gcp))],
              // Invicto = partidos seguidos sin perder (empates incluidos), desde 2
              [
                tx.stats.invicto,
                tx.stats.actualMejor(
                  s.rachaInvicta ? tx.comun.partidos(s.rachaInvicta) : tx.stats.sinInvicto,
                  s.mejorInvicta ? tx.comun.partidos(s.mejorInvicta) : tx.stats.sinInvicto,
                ),
              ],
              // Valla invicta = partidos seguidos sin recibir goles
              [
                tx.stats.vallas,
                tx.stats.actualMejor(
                  s.vallaActual ? tx.comun.partidos(s.vallaActual) : tx.stats.sinValla,
                  s.mejorValla ? tx.comun.partidos(s.mejorValla) : tx.stats.sinValla,
                ),
              ],
              [tx.stats.rachaActual, textoRacha(s, tx)],
              [
                tx.stats.mejorRacha,
                s.mejorRacha ? tx.stats.victoriasSeguidas(s.mejorRacha) : tx.stats.sinVictorias,
              ],
              [tx.stats.mayorGoleada, s.mejor ? tx.stats.goleadaA(`${s.mejor.yo}-${s.mejor.el}`, nombre(s.mejor.riv)) : '—'],
              [tx.stats.peorDerrota, s.peor ? tx.stats.derrotaContra(`${s.peor.yo}-${s.peor.el}`, nombre(s.peor.riv)) : tx.stats.nuncaPerdio],
              [
                tx.stats.favorito,
                s.favorito ? tx.stats.leGano(nombre(s.favorito.id), s.favorito.veces) : '—',
              ],
              [tx.stats.papa, s.papa ? tx.stats.perdio(nombre(s.papa.id), s.papa.veces) : tx.stats.nadie],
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
