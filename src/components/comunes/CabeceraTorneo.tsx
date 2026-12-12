/**
 * Cabecera de las pestañas. Cambia según la sección:
 *
 *  Jugadores (completa, pantalla propia):
 *    [←] [JUGADORES]
 *    NOMBRE DEL TORNEO (editable)
 *    explicación + formulario "agregar jugador"
 *
 *  Liga / Fixture / Eliminatoria / Estadísticas (compacta, deja más espacio al contenido):
 *    [NOMBRE DEL TORNEO]
 *    TABLA DE POSICIONES / FIXTURE Y FECHAS / LLAVES ELIMINATORIAS / ESTADÍSTICAS
 *
 * Mis torneos, Jugadores y Respaldo se abren desde el menú flotante (engranaje).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import type { Vista } from '@/torneo/tipos';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_CLUB, MAX_NOMBRE, MAX_TITULO } from '@/torneo/utilidades';
import { useColores, useEstilos, useFuentes, type Colores, type Fuentes, type Forma } from '@/theme/tema';

/** Título grande de las secciones compactas. */
const TITULOS: Record<Exclude<Vista, 'jug'>, string> = {
  liga: 'Tabla de posiciones',
  fix: 'Fixture y fechas',
  copa: 'Llaves eliminatorias',
  stats: 'Estadísticas',
};

export function CabeceraTorneo({ seccion }: { seccion: Vista }) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const fuentes = useFuentes();
  const { torneo, cambiarTitulo } = useTorneo();
  const completa = seccion === 'jug';
  // Mayúsculas en el texto mismo (no con textTransform: en Android mide mal)
  const textoTag = completa ? 'Jugadores' : torneo.titulo;
  const enMayusculas = fuentes.mayusculas === 'uppercase';

  return (
    <View style={[estilos.cabecera, !completa && estilos.cabeceraCompacta]}>
      {/* Fila superior: [volver] + etiqueta inclinada */}
      <View style={estilos.filaSuperior}>
        {completa && (
          <Pressable
            onPress={() => router.canGoBack() ? router.back() : router.replace('/')}
            accessibilityRole="button"
            accessibilityLabel="Volver"
            hitSlop={8}
            style={({ pressed }) => [estilos.volver, pressed && { borderColor: colores.cian }]}>
            <Ionicons name="chevron-back" size={20} color={colores.tinta} />
          </Pressable>
        )}
        <View style={estilos.tag}>
          <Text style={estilos.tagTexto} numberOfLines={1}>
            {enMayusculas ? textoTag.toUpperCase() : textoTag}
          </Text>
        </View>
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
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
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

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  cabecera: { paddingTop: 12, paddingBottom: 18, gap: 6 },
  cabeceraCompacta: { paddingBottom: 14, gap: 2 },
  filaSuperior: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: 12,
    minHeight: 36,
  },
  volver: {
    width: 36,
    height: 36,
    borderRadius: forma.suave(8),
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tag: {
    flexShrink: 1,
    backgroundColor: colores.lima,
    paddingHorizontal: 12,
    paddingVertical: 2,
    transform: [{ skewX: fuentes.inclinado ? '-12deg' : '0deg' }],
    borderRadius: forma.suave(8),
  },
  tagTexto: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    // Solo en Clásico: con Inter en Android el espaciado se mide mal y corta el texto
    letterSpacing: fuentes.inclinado ? 1 : 0,
    color: colores.textoSobreAcento,
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 38,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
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
    ...(forma.redondeada ? { borderRadius: 10 } : { borderTopLeftRadius: 10 }),
  },
  botonAgregar: { height: 48, flexGrow: 1 },
  linea: { flexDirection: 'row', height: 2, marginTop: 10 },
  tramo: { flex: 1 },
});
