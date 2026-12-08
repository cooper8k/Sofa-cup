/**
 * Cabecera de las pestañas. Cambia según la sección:
 *
 *  Jugadores (completa):
 *    [JUGADORES]                         [Torneos]
 *    NOMBRE DEL TORNEO (editable)
 *    explicación + formulario "agregar jugador"
 *
 *  Liga / Fixture / Eliminatoria (compacta, deja más espacio al contenido):
 *    [NOMBRE DEL TORNEO]                 [Torneos]
 *    TABLA DE POSICIONES / FIXTURE Y FECHAS / LLAVES ELIMINATORIAS
 *
 * El botón "Torneos" abre la pantalla para cambiar, crear o borrar torneos.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import type { Vista } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_CLUB, MAX_NOMBRE, MAX_TITULO } from '@/torneo/utilidades';
import { colores, fuentes } from '@/theme/tema';

/** Título grande de las secciones compactas. */
const TITULOS: Record<Exclude<Vista, 'jug'>, string> = {
  liga: 'Tabla de posiciones',
  fix: 'Fixture y fechas',
  copa: 'Llaves eliminatorias',
};

export function CabeceraTorneo({ seccion }: { seccion: Vista }) {
  const { torneo, torneos, cambiarTitulo } = useTorneo();
  const completa = seccion === 'jug';

  return (
    <View style={[estilos.cabecera, !completa && estilos.cabeceraCompacta]}>
      {/* Fila superior: etiqueta inclinada + botón Torneos */}
      <View style={estilos.filaSuperior}>
        <View style={estilos.tag}>
          <Text style={estilos.tagTexto} numberOfLines={1}>
            {completa ? 'JUGADORES' : torneo.titulo.toUpperCase()}
          </Text>
        </View>
        <Pressable
          onPress={() => router.push('/torneos')}
          accessibilityRole="button"
          accessibilityLabel={`Mis torneos (${torneos.length})`}
          style={({ pressed }) => [estilos.botonTorneos, pressed && { borderColor: colores.cian }]}>
          <Ionicons name="albums-outline" size={16} color={colores.cian} />
          <Text style={estilos.botonTorneosTexto}>Torneos · {torneos.length}</Text>
        </Pressable>
      </View>

      {completa ? (
        <>
          <TextInput
            value={torneo.titulo}
            onChangeText={cambiarTitulo}
            maxLength={MAX_TITULO}
            accessibilityLabel="Nombre del torneo"
            style={estilos.titulo}
          />
          <Text style={estilos.sub}>
            Agrega a los jugadores con su club. Aquí puedes cambiar sus datos; la tabla se calcula sola con los partidos.
          </Text>
          <FormularioJugador />
        </>
      ) : (
        <Text style={[estilos.titulo, estilos.tituloCompacto]} accessibilityRole="header">
          {TITULOS[seccion]}
        </Text>
      )}

      {/* Línea degradada inferior (aproximada con dos tramos) */}
      <View style={estilos.linea}>
        <View style={[estilos.tramo, { backgroundColor: colores.lima }]} />
        <View style={[estilos.tramo, { backgroundColor: colores.cian, opacity: 0.6 }]} />
      </View>
    </View>
  );
}

/** Formulario "Jugador o equipo" + "Club" + botón Agregar (solo en Jugadores). */
function FormularioJugador() {
  const { agregarEquipo } = useTorneo();
  const [nombre, setNombre] = useState('');
  const [club, setClub] = useState('');

  const agregar = () => {
    if (agregarEquipo(nombre, club)) {
      setNombre('');
      setClub('');
    }
  };

  return (
    <View style={estilos.agregar}>
      <TextInput
        value={nombre}
        onChangeText={setNombre}
        placeholder="Jugador o equipo"
        placeholderTextColor={colores.apagado}
        maxLength={MAX_NOMBRE}
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={agregar}
        accessibilityLabel="Jugador o equipo"
        style={[estilos.campo, { flexGrow: 2 }]}
      />
      <TextInput
        value={club}
        onChangeText={setClub}
        placeholder="Club (opcional)"
        placeholderTextColor={colores.apagado}
        maxLength={MAX_CLUB}
        autoCorrect={false}
        returnKeyType="done"
        onSubmitEditing={agregar}
        accessibilityLabel="Club con el que juega"
        style={estilos.campo}
      />
      <Boton titulo="+ Agregar" onPress={agregar} estilo={estilos.botonAgregar} />
    </View>
  );
}

const estilos = StyleSheet.create({
  cabecera: { paddingTop: 12, paddingBottom: 18, gap: 6 },
  cabeceraCompacta: { paddingBottom: 14, gap: 2 },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  tag: {
    flexShrink: 1,
    backgroundColor: colores.lima,
    paddingHorizontal: 12,
    paddingVertical: 2,
    transform: [{ skewX: '-12deg' }],
  },
  tagTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: 1,
    color: colores.textoSobreAcento,
  },
  botonTorneos: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 36,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
  },
  botonTorneosTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 0.5,
    color: colores.cian,
    textTransform: 'uppercase',
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 38,
    color: colores.tinta,
    textTransform: 'uppercase',
    paddingVertical: 2,
    paddingRight: 8, // espacio para la cursiva simulada
  },
  tituloCompacto: { fontSize: 30, marginTop: 4 },
  sub: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 15 },
  agregar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  campo: {
    flexGrow: 1,
    flexBasis: 140,
    height: 48,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: fuentes.texto,
    backgroundColor: colores.panel1,
    color: colores.tinta,
    borderTopLeftRadius: 10,
  },
  botonAgregar: { height: 48, flexGrow: 1 },
  linea: { flexDirection: 'row', height: 2, marginTop: 10 },
  tramo: { flex: 1 },
});
