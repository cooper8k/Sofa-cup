/**
 * Menú flotante (abajo a la derecha, encima de la barra de pestañas).
 *
 * Un botón con engranaje; al tocarlo gira y despliega hacia arriba:
 *  - Estilo: Estadio · Claro · Oscuro (cambia al instante; el menú sigue abierto),
 *  - Idioma: Auto (el del teléfono) · Español · English,
 *  - las opciones "Respaldo", "Mis torneos", "Jugadores" y "Privacidad"
 *    (esta última abre la política en el navegador).
 * Tocar fuera (el fondo oscurecido) o una opción lo cierra.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useEffect, useState, type ComponentProps } from 'react';
import { Animated, Easing, Pressable, StyleSheet, Text, View } from 'react-native';

import { URL_PRIVACIDAD } from '@/enlaces';
import { useTorneo } from '@/torneo/TorneoContext';
import { ORDEN_TEMAS, TEMAS, useEstilos, useTema, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { NOMBRE_IDIOMA, ORDEN_IDIOMAS, useIdioma } from '@/idioma/idioma';

type NombreIcono = ComponentProps<typeof Ionicons>['name'];

type Opcion = { icono: NombreIcono; titulo: string; detalle: string; accion: () => void; color: string };

export function MenuFlotante() {
  const { colores, tema, cambiarTema } = useTema();
  const estilos = useEstilos(crearEstilos);
  const { torneo, torneos } = useTorneo();
  const { t: tx, preferencia, cambiarIdioma } = useIdioma();
  const [abierto, setAbierto] = useState(false);
  // 0 = cerrado, 1 = abierto (anima giro, fondo y opciones)
  const [progreso] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(progreso, {
      toValue: abierto ? 1 : 0,
      duration: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [abierto, progreso]);

  const nJug = torneo.equipos.length;
  const opciones: Opcion[] = [
    {
      icono: 'cloud-upload',
      titulo: tx.menu.respaldo,
      detalle: tx.menu.respaldoDetalle,
      accion: () => router.push('/respaldo'),
      color: colores.oro,
    },
    {
      icono: 'albums',
      titulo: tx.menu.misTorneos,
      detalle: tx.menu.guardados(torneos.length),
      accion: () => router.push('/torneos'),
      color: colores.cian,
    },
    {
      icono: 'people',
      titulo: tx.menu.jugadores,
      detalle: tx.comun.jugadores(nJug),
      accion: () => router.push('/jugadores'),
      color: colores.lima,
    },
    {
      icono: 'shield-checkmark',
      titulo: tx.menu.privacidad,
      detalle: tx.menu.privacidadDetalle,
      // Se abre en el navegador del sistema (la página está publicada aparte)
      accion: () => void WebBrowser.openBrowserAsync(URL_PRIVACIDAD),
      color: colores.apagado,
    },
  ];

  const elegir = (o: Opcion) => {
    setAbierto(false);
    o.accion();
  };

  const giro = progreso.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '90deg'] });

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      {/* Fondo oscurecido: tocarlo cierra el menú */}
      <Animated.View
        style={[StyleSheet.absoluteFill, estilos.fondo, { opacity: progreso }]}
        pointerEvents={abierto ? 'auto' : 'none'}>
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => setAbierto(false)}
          accessibilityLabel={tx.menu.cerrar}
        />
      </Animated.View>

      <View style={estilos.columna} pointerEvents="box-none">
        {/* Estilo visual: tres botones con una muestra de sus colores */}
        <Animated.View
          pointerEvents={abierto ? 'auto' : 'none'}
          style={[
            estilos.estilos,
            {
              opacity: progreso,
              transform: [
                { translateY: progreso.interpolate({ inputRange: [0, 1], outputRange: [20 * (opciones.length + 2), 0] }) },
              ],
            },
          ]}>
          <Text style={estilos.rotulo}>{tx.menu.estilo}</Text>
          <View style={estilos.filaEstilos} accessibilityRole="radiogroup">
            {ORDEN_TEMAS.map((nombre) => {
              const t = TEMAS[nombre];
              const activo = nombre === tema;
              return (
                <Pressable
                  key={nombre}
                  onPress={() => cambiarTema(nombre)}
                  accessibilityRole="radio"
                  accessibilityLabel={tx.menu.estiloDe(tx.temas[nombre])}
                  accessibilityState={{ checked: activo }}
                  accessibilityElementsHidden={!abierto}
                  importantForAccessibility={abierto ? 'auto' : 'no-hide-descendants'}
                  style={({ pressed }) => [
                    estilos.chip,
                    activo && { borderColor: colores.lima },
                    pressed && { opacity: 0.7 },
                  ]}>
                  {/* Muestra: fondo del tema con sus dos acentos */}
                  <View style={[estilos.muestra, { backgroundColor: t.colores.fondo, borderColor: t.colores.linea }]}>
                    <View style={[estilos.punto, { backgroundColor: t.colores.lima }]} />
                    <View style={[estilos.punto, { backgroundColor: t.colores.cian }]} />
                  </View>
                  <Text style={[estilos.chipTexto, activo && { color: colores.lima }]}>{tx.temas[nombre]}</Text>
                </Pressable>
              );
            })}
          </View>

          {/* Idioma: Auto sigue al teléfono */}
          <Text style={[estilos.rotulo, estilos.separado]}>{tx.menu.idioma}</Text>
          <View style={estilos.filaEstilos} accessibilityRole="radiogroup">
            {ORDEN_IDIOMAS.map((p) => {
              const activo = p === preferencia;
              const nombre = p === 'auto' ? tx.menu.auto : NOMBRE_IDIOMA[p];
              return (
                <Pressable
                  key={p}
                  onPress={() => cambiarIdioma(p)}
                  accessibilityRole="radio"
                  accessibilityLabel={tx.menu.idiomaDe(nombre)}
                  accessibilityState={{ checked: activo }}
                  accessibilityElementsHidden={!abierto}
                  importantForAccessibility={abierto ? 'auto' : 'no-hide-descendants'}
                  style={({ pressed }) => [
                    estilos.chip,
                    estilos.chipIdioma,
                    activo && { borderColor: colores.lima },
                    pressed && { opacity: 0.7 },
                  ]}>
                  <Text
                    style={[estilos.chipTexto, estilos.chipTextoIdioma, activo && { color: colores.lima }]}
                    numberOfLines={1}>
                    {nombre}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </Animated.View>

        {/* Opciones: aparecen subiendo desde el botón */}
        {opciones.map((o, i) => (
          <Animated.View
            key={o.titulo}
            pointerEvents={abierto ? 'auto' : 'none'}
            style={{
              opacity: progreso,
              transform: [
                {
                  translateY: progreso.interpolate({
                    inputRange: [0, 1],
                    outputRange: [20 * (opciones.length - i), 0],
                  }),
                },
              ],
            }}>
            <Pressable
              onPress={() => elegir(o)}
              accessibilityRole="button"
              accessibilityLabel={`${o.titulo}, ${o.detalle}`}
              accessibilityElementsHidden={!abierto}
              importantForAccessibility={abierto ? 'auto' : 'no-hide-descendants'}
              style={({ pressed }) => [estilos.opcion, { borderLeftColor: o.color }, pressed && { borderColor: o.color }]}>
              <View style={estilos.textos}>
                <Text style={estilos.titulo}>{o.titulo}</Text>
                <Text style={estilos.detalle}>{o.detalle}</Text>
              </View>
              <View style={[estilos.icono, { borderColor: o.color }]}>
                <Ionicons name={o.icono} size={22} color={o.color} />
              </View>
            </Pressable>
          </Animated.View>
        ))}

        {/* Botón principal con engranaje */}
        <Pressable
          onPress={() => setAbierto((a) => !a)}
          accessibilityRole="button"
          accessibilityLabel={abierto ? tx.menu.cerrar : tx.menu.abrir}
          accessibilityState={{ expanded: abierto }}
          style={({ pressed }) => [estilos.boton, pressed && { opacity: 0.85 }]}>
          <Animated.View style={{ transform: [{ rotate: giro }] }}>
            <Ionicons name={abierto ? 'close' : 'settings-sharp'} size={28} color={colores.textoSobreAcento} />
          </Animated.View>
        </Pressable>
      </View>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  fondo: { backgroundColor: colores.velo },
  columna: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    alignItems: 'flex-end',
    gap: 10,
  },
  estilos: {
    width: 260,
    padding: 10,
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    ...(forma.redondeada ? { borderRadius: 12 } : { borderBottomRightRadius: 12 }),
    marginBottom: 4,
  },
  rotulo: {
    fontFamily: fuentes.condensada,
    fontSize: 13,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
    marginBottom: 6,
  },
  filaEstilos: { flexDirection: 'row', gap: 6 },
  separado: { marginTop: 10 },
  chipIdioma: { paddingVertical: 8 },
  chipTextoIdioma: { fontSize: 13 },
  chip: {
    flex: 1,
    borderRadius: forma.suave(8),
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.panel1,
  },
  muestra: {
    width: 40,
    height: 24,
    borderRadius: forma.suave(6),
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  punto: { width: 8, height: 8, borderRadius: 4 },
  chipTexto: {
    fontFamily: fuentes.condensadaNegra,
    fontSize: 15,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  opcion: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    width: 260,
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 8,
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    borderLeftWidth: 4,
    ...(forma.redondeada ? { borderRadius: 12 } : { borderBottomRightRadius: 12 }),
  },
  textos: { flex: 1 },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 20,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  detalle: { fontFamily: fuentes.texto, fontSize: 13, color: colores.apagado },
  icono: {
    width: 42,
    height: 42,
    borderRadius: forma.suave(10),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colores.panel1,
  },
  boton: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colores.lima,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
    // Sombra (iOS / web) y elevación (Android)
    shadowColor: colores.lima,
    shadowOpacity: 0.45,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 8,
  },
});
