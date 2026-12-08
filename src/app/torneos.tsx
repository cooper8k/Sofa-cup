/**
 * Pantalla modal "Mis torneos".
 *
 * Lista todos los torneos guardados (el más reciente primero). Desde aquí:
 *  - se abre otro torneo (tocándolo),
 *  - se crea uno nuevo,
 *  - se elimina uno (con confirmación).
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { FondoBalones, INTENSIDAD_FONDO } from '@/components/comunes/FondoBalones';
import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { Subtitulo, TituloSeccion } from '@/components/ui/Tarjeta';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_TITULO } from '@/torneo/utilidades';
import { colores, fuentes } from '@/theme/tema';

export default function TorneosScreen() {
  const { torneos, crearTorneo, abrirTorneo, eliminarTorneo } = useTorneo();
  const [nombre, setNombre] = useState('');
  const [porBorrar, setPorBorrar] = useState<string | null>(null);

  const cerrar = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const crear = () => {
    crearTorneo(nombre);
    setNombre('');
    cerrar();
  };

  const abrir = (id: string) => {
    abrirTorneo(id);
    cerrar();
  };

  const tituloPorBorrar = torneos.find((t) => t.id === porBorrar)?.titulo;

  return (
    <SafeAreaView style={estilos.raiz}>
      <FondoBalones intensidad={INTENSIDAD_FONDO} />
      {/* Encabezado con botón de cerrar */}
      <View style={estilos.encabezado}>
        <View style={{ flex: 1 }}>
          <TituloSeccion texto="Mis torneos" />
        </View>
        <Pressable onPress={cerrar} accessibilityRole="button" accessibilityLabel="Cerrar" style={estilos.cerrar}>
          <Ionicons name="close" size={24} color={colores.tinta} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {/* Crear torneo nuevo */}
        <View style={estilos.nuevo}>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder="Nombre (ej. Copa Psicola)"
            placeholderTextColor={colores.apagado}
            maxLength={MAX_TITULO}
            returnKeyType="done"
            onSubmitEditing={crear}
            accessibilityLabel="Nombre del torneo nuevo"
            style={estilos.campo}
          />
          <Boton titulo="+ Nuevo torneo" onPress={crear} />
        </View>

        <Subtitulo texto={`Guardados (${torneos.length})`} />

        {torneos.map((t) => (
          <View key={t.id} style={[estilos.fila, t.activo && estilos.filaActiva]}>
            {/* Tocar la tarjeta abre el torneo */}
            <Pressable
              onPress={() => abrir(t.id)}
              accessibilityRole="button"
              accessibilityLabel={`Abrir ${t.titulo}`}
              accessibilityState={{ selected: t.activo }}
              style={({ pressed }) => [estilos.info, pressed && { opacity: 0.6 }]}>
              <Text style={[estilos.titulo, t.activo && { color: colores.lima }]} numberOfLines={1}>
                {t.titulo}
              </Text>
              <Text style={estilos.detalle}>
                {t.jugadores} {t.jugadores === 1 ? 'jugador' : 'jugadores'} · {t.partidos}{' '}
                {t.partidos === 1 ? 'partido' : 'partidos'}
                {t.activo ? ' · abierto' : ''}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setPorBorrar(t.id)}
              accessibilityRole="button"
              accessibilityLabel={`Eliminar ${t.titulo}`}
              style={estilos.borrar}>
              {({ pressed }) => (
                <Ionicons name="trash-outline" size={20} color={pressed ? colores.magenta : colores.apagado} />
              )}
            </Pressable>
          </View>
        ))}

        <Confirmacion
          visible={!!porBorrar}
          mensaje={`¿Eliminar "${tituloPorBorrar}"? Se borran sus jugadores, partidos y llaves. No se puede deshacer.`}
          textoSi="Sí, eliminar"
          alConfirmar={() => {
            if (porBorrar) eliminarTorneo(porBorrar);
            setPorBorrar(null);
          }}
          alCancelar={() => setPorBorrar(null)}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const estilos = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: '#050811' },
  encabezado: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingTop: 12,
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
  },
  cerrar: {
    width: 48,
    height: 48,
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  contenido: {
    width: '100%',
    maxWidth: 720,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 40,
  },
  nuevo: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  campo: {
    flexGrow: 1,
    flexBasis: 200,
    height: 48,
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 14,
    fontSize: 16,
    fontFamily: fuentes.texto,
    backgroundColor: colores.panel1,
    color: colores.tinta,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    borderLeftWidth: 4,
  },
  filaActiva: { borderLeftColor: colores.lima, backgroundColor: '#c6ff3d0d' },
  info: { flex: 1, paddingVertical: 12, paddingHorizontal: 14 },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontSize: 20,
    color: colores.tinta,
    textTransform: 'uppercase',
  },
  detalle: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado },
  borrar: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});
