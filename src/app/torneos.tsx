/**
 * Pantalla modal "Mis torneos".
 *
 * Lista todos los torneos guardados (el más reciente primero). Desde aquí:
 *  - se abre otro torneo (tocándolo),
 *  - se crea uno nuevo,
 *  - se renombra uno (lápiz: el nombre se edita ahí mismo),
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
import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

export default function TorneosScreen() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneos, crearTorneo, abrirTorneo, renombrarTorneo, eliminarTorneo } = useTorneo();
  const tx = useTextos();
  const [nombre, setNombre] = useState('');
  const [porBorrar, setPorBorrar] = useState<string | null>(null);
  // Torneo cuyo nombre se está editando y el texto en curso
  const [editando, setEditando] = useState<string | null>(null);
  const [nombreEditado, setNombreEditado] = useState('');

  const empezarEdicion = (id: string, titulo: string) => {
    setEditando(id);
    setNombreEditado(titulo);
  };

  const guardarNombre = () => {
    if (editando && renombrarTorneo(editando, nombreEditado)) setEditando(null);
  };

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
          <TituloSeccion texto={tx.torneos.titulo} />
        </View>
        <Pressable onPress={cerrar} accessibilityRole="button" accessibilityLabel={tx.comun.cerrar} style={estilos.cerrar}>
          <Ionicons name="close" size={24} color={colores.tinta} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={estilos.contenido} keyboardShouldPersistTaps="handled">
        {/* Crear torneo nuevo */}
        <View style={estilos.nuevo}>
          <TextInput
            value={nombre}
            onChangeText={setNombre}
            placeholder={tx.torneos.nombreEj}
            placeholderTextColor={colores.apagado}
            maxLength={MAX_TITULO}
            returnKeyType="done"
            onSubmitEditing={crear}
            accessibilityLabel={tx.bienvenida.etiqueta}
            style={estilos.campo}
          />
          <Boton titulo={tx.torneos.nuevo} onPress={crear} />
        </View>

        <Subtitulo texto={tx.torneos.guardados(torneos.length)} />

        {torneos.map((t) => (
          <View key={t.id} style={[estilos.fila, t.activo && estilos.filaActiva]}>
            {editando === t.id ? (
              <>
                {/* Edición del nombre en la misma fila */}
                <TextInput
                  value={nombreEditado}
                  onChangeText={setNombreEditado}
                  maxLength={MAX_TITULO}
                  autoFocus
                  selectTextOnFocus
                  returnKeyType="done"
                  onSubmitEditing={guardarNombre}
                  accessibilityLabel={tx.torneos.nuevoNombre(t.titulo)}
                  style={estilos.campoNombre}
                />
                <Pressable
                  onPress={guardarNombre}
                  accessibilityRole="button"
                  accessibilityLabel={tx.torneos.guardarNombre}
                  style={estilos.accion}>
                  {({ pressed }) => (
                    <Ionicons name="checkmark" size={24} color={pressed ? colores.tinta : colores.lima} />
                  )}
                </Pressable>
                <Pressable
                  onPress={() => setEditando(null)}
                  accessibilityRole="button"
                  accessibilityLabel={tx.torneos.cancelarEdicion}
                  style={estilos.accion}>
                  {({ pressed }) => (
                    <Ionicons name="close" size={22} color={pressed ? colores.tinta : colores.apagado} />
                  )}
                </Pressable>
              </>
            ) : (
              <>
                {/* Tocar la tarjeta abre el torneo */}
                <Pressable
                  onPress={() => abrir(t.id)}
                  accessibilityRole="button"
                  accessibilityLabel={tx.torneos.abrir(t.titulo)}
                  accessibilityState={{ selected: t.activo }}
                  style={({ pressed }) => [estilos.info, pressed && { opacity: 0.6 }]}>
                  <Text style={[estilos.titulo, t.activo && { color: colores.lima }]} numberOfLines={1}>
                    {t.titulo}
                  </Text>
                  <Text style={estilos.detalle}>
                    {tx.comun.jugadores(t.jugadores)} · {tx.comun.partidos(t.partidos)}
                    {t.activo ? tx.torneos.abierto : ''}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => empezarEdicion(t.id, t.titulo)}
                  accessibilityRole="button"
                  accessibilityLabel={tx.torneos.renombrar(t.titulo)}
                  style={estilos.accion}>
                  {({ pressed }) => (
                    <Ionicons name="pencil" size={19} color={pressed ? colores.cian : colores.apagado} />
                  )}
                </Pressable>
                <Pressable
                  onPress={() => setPorBorrar(t.id)}
                  accessibilityRole="button"
                  accessibilityLabel={tx.torneos.eliminar(t.titulo)}
                  style={estilos.borrar}>
                  {({ pressed }) => (
                    <Ionicons name="trash-outline" size={20} color={pressed ? colores.magenta : colores.apagado} />
                  )}
                </Pressable>
              </>
            )}
          </View>
        ))}

        <Confirmacion
          visible={!!porBorrar}
          mensaje={tx.torneos.confirmar(tituloPorBorrar ?? '')}
          textoSi={tx.torneos.siEliminar}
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

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  raiz: { flex: 1, backgroundColor: colores.fondoProfundo },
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
    borderRadius: forma.suave(10),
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
    borderRadius: forma.suave(10),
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
    borderRadius: forma.suave(10),
    alignItems: 'center',
    marginTop: 8,
    backgroundColor: colores.panel1,
    borderWidth: 1,
    borderColor: colores.linea,
    borderLeftWidth: 4,
  },
  filaActiva: { borderLeftColor: colores.lima, backgroundColor: alfa(colores.lima, '0d') },
  info: { flex: 1, paddingVertical: 12, paddingHorizontal: 14 },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontSize: 20,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  detalle: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado },
  accion: { width: 46, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  campoNombre: {
    flex: 1,
    borderRadius: forma.suave(8),
    minHeight: 48,
    marginVertical: 8,
    marginLeft: 10,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: colores.cian,
    backgroundColor: colores.fondo,
    color: colores.tinta,
    fontFamily: fuentes.condensadaNegra,
    fontSize: 20,
    textTransform: fuentes.mayusculas,
  },
  borrar: { width: 52, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
});
