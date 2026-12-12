/**
 * Pantalla de inicio: aparece cada vez que se abre la app.
 *
 *   ¿CÓMO SE LLAMA TU TORNEO?
 *   [ Ej. Copa Psicola      ]
 *   [ Crear torneo ]
 *   ───────── o ─────────
 *   [ Continuar torneo ]      ← solo si ya hay un torneo guardado;
 *     3 torneos guardados        abre "Mis torneos" para elegir cuál
 *
 * La primera vez (nada guardado) no hay "Continuar": hay que darle nombre
 * al torneo, así nunca se ve una tabla ya creada sin nombre.
 *
 * Se dibuja encima de todo (posición absoluta), debajo de la pantalla de
 * carga. `enfocar` se activa cuando la pantalla de carga termina, para que
 * el teclado no aparezca encima de la animación del logo.
 */
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/ui/Boton';
import { useTorneo } from '@/torneo/TorneoContext';
import { MAX_TITULO } from '@/torneo/utilidades';
import { useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

import { FondoBalones } from './FondoBalones';

type Props = {
  /** true cuando ya se puede abrir el teclado (terminó la pantalla de carga). */
  enfocar: boolean;
};

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

export function Bienvenida({ enfocar }: Props) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneos, primeraVez, empezar, continuar } = useTorneo();
  const [nombre, setNombre] = useState('');
  const campo = useRef<ComponentRef<typeof TextInput>>(null);

  // El teclado se abre solo la primera vez; si ya hay torneos, lo más
  // probable es continuar, y el teclado taparía ese botón.
  useEffect(() => {
    if (enfocar && primeraVez) campo.current?.focus();
  }, [enfocar, primeraVez]);

  const crear = () => {
    if (nombre.trim()) empezar(nombre);
  };

  /** "Continuar torneo": cierra el inicio y abre "Mis torneos" para elegir cuál. */
  const elegirTorneo = () => {
    continuar();
    router.push('/torneos');
  };

  return (
    <View style={[StyleSheet.absoluteFill, estilos.fondo]}>
      <FondoBalones />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={estilos.centro} keyboardShouldPersistTaps="handled">
            <View style={estilos.hoja}>
              <Text style={estilos.saludo}>
                {primeraVez ? 'Bienvenido a Sofa Cup' : 'Sofa Cup'}
              </Text>

              {/* Crear torneo nuevo */}
              <Text style={estilos.titulo}>
                {primeraVez ? '¿Cómo se llama tu torneo?' : 'Nuevo torneo'}
              </Text>
              {primeraVez && (
                <Text style={estilos.nota}>
                  Después puedes cambiarlo y crear todos los torneos que quieras.
                </Text>
              )}
              <TextInput
                ref={campo}
                value={nombre}
                onChangeText={setNombre}
                placeholder="Ej. Copa Psicola"
                placeholderTextColor={colores.apagado}
                maxLength={MAX_TITULO}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={crear}
                accessibilityLabel="Nombre del torneo nuevo"
                style={estilos.campo}
              />
              <Boton titulo="Crear torneo" onPress={crear} deshabilitado={!nombre.trim()} />

              {/* Continuar el último torneo abierto */}
              {!primeraVez && (
                <>
                  <View style={estilos.separador}>
                    <View style={estilos.raya} />
                    <Text style={estilos.o}>o</Text>
                    <View style={estilos.raya} />
                  </View>
                  <Boton titulo="Continuar torneo" variante="contorno" onPress={elegirTorneo} />
                  <Text style={estilos.detalle}>
                    {plural(torneos.length, 'torneo guardado', 'torneos guardados')}
                  </Text>
                </>
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fondo: { backgroundColor: colores.fondo, zIndex: 900 },
  centro: { flexGrow: 1, justifyContent: 'center', padding: 20 },
  hoja: { width: '100%', maxWidth: 520, alignSelf: 'center', gap: 12 },
  saludo: {
    fontFamily: fuentes.condensada,
    fontSize: 16,
    letterSpacing: 4,
    color: colores.lima,
    textTransform: fuentes.mayusculas,
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 34,
    lineHeight: 38,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  nota: { fontFamily: fuentes.texto, fontSize: 14, color: colores.apagado },
  campo: {
    height: 52,
    borderRadius: forma.suave(10),
    borderWidth: 1,
    borderColor: colores.linea,
    paddingHorizontal: 14,
    fontSize: 18,
    fontFamily: fuentes.texto,
    backgroundColor: colores.panel1,
    color: colores.tinta,
    marginTop: 8,
  },
  separador: { flexDirection: 'row', alignItems: 'center', gap: 12, marginVertical: 8 },
  raya: { flex: 1, height: 1, backgroundColor: colores.linea },
  o: { fontFamily: fuentes.condensada, fontSize: 16, color: colores.apagado, textTransform: fuentes.mayusculas },
  detalle: { fontFamily: fuentes.texto, fontSize: 14, color: colores.apagado, textAlign: 'center' },
});
