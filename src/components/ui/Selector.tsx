/**
 * Selector desplegable (reemplaza al <select> del HTML).
 *
 * React Native no trae un "select" multiplataforma, así que mostramos un
 * botón con el valor actual y, al tocarlo, un modal con la lista de opciones.
 */
import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';

import { alfa, useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

export type Opcion<T extends string | number> = { valor: T; etiqueta: string };

type Props<T extends string | number> = {
  opciones: Opcion<T>[];
  valor: T | null;
  alCambiar: (v: T) => void;
  /** Texto cuando no hay nada elegido. */
  marcador: string;
  etiqueta: string;
  deshabilitado?: boolean;
};

export function Selector<T extends string | number>({
  opciones,
  valor,
  alCambiar,
  marcador,
  etiqueta,
  deshabilitado,
}: Props<T>) {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const [abierto, setAbierto] = useState(false);
  const actual = opciones.find((o) => o.valor === valor);

  return (
    <>
      <Pressable
        onPress={() => setAbierto(true)}
        disabled={deshabilitado}
        accessibilityRole="button"
        accessibilityLabel={`${etiqueta}: ${actual?.etiqueta ?? marcador}`}
        style={[estilos.boton, deshabilitado && { opacity: 0.4 }]}>
        <Text style={[estilos.valor, !actual && estilos.vacio]} numberOfLines={1}>
          {actual?.etiqueta ?? marcador}
        </Text>
        <Ionicons name="chevron-down" size={16} color={colores.apagado} />
      </Pressable>

      <Modal
        visible={abierto}
        transparent
        animationType="fade"
        onRequestClose={() => setAbierto(false)}>
        {/* Tocar fuera de la lista la cierra */}
        <Pressable style={estilos.fondo} onPress={() => setAbierto(false)}>
          <View style={estilos.hoja}>
            <Text style={estilos.titulo}>{etiqueta}</Text>
            <FlatList
              data={opciones}
              keyExtractor={(o) => String(o.valor)}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => {
                    alCambiar(item.valor);
                    setAbierto(false);
                  }}
                  style={({ pressed }) => [
                    estilos.opcion,
                    item.valor === valor && estilos.opcionActiva,
                    pressed && { opacity: 0.6 },
                  ]}>
                  <Text style={[estilos.valor, item.valor === valor && { color: colores.lima }]}>
                    {item.etiqueta}
                  </Text>
                </Pressable>
              )}
            />
          </View>
        </Pressable>
      </Modal>
    </>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  boton: {
    height: 50,
    borderRadius: forma.suave(10),
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: alfa(colores.contraste, '22'),
    backgroundColor: alfa(colores.fondo, 'cc'),
  },
  valor: {
    flex: 1,
    fontFamily: fuentes.condensada,
    fontSize: 17,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  vacio: { color: colores.apagado, textTransform: 'none' },
  fondo: {
    flex: 1,
    backgroundColor: colores.velo,
    justifyContent: 'center',
    padding: 24,
  },
  hoja: {
    maxHeight: '75%',
    borderRadius: forma.suave(12),
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 12,
    width: '100%',
    maxWidth: 480,
    alignSelf: 'center',
  },
  titulo: {
    fontFamily: fuentes.condensada,
    fontSize: 14,
    letterSpacing: 1,
    color: colores.apagado,
    textTransform: fuentes.mayusculas,
    marginBottom: 8,
  },
  opcion: {
    borderRadius: forma.suave(8),
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: alfa(colores.contraste, '0f'),
  },
  opcionActiva: { backgroundColor: alfa(colores.lima, '12') },
});
