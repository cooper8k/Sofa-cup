/**
 * Herramientas al pie de cada pestaña: exportar e importar un respaldo y
 * vaciar el torneo abierto.
 *
 * - Exportar: en web descarga un .json; en el teléfono abre el menú
 *   "Compartir" con el JSON como texto (guárdalo en Notas, WhatsApp, etc.).
 * - Importar: abre un cuadro donde pegas ese texto; se agrega como un
 *   torneo NUEVO (no pisa el que está abierto).
 * - Vaciar torneo: borra jugadores y partidos SOLO del torneo abierto.
 */
import { useState } from 'react';
import { Modal, Platform, Share, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { useTorneo } from '@/torneo/TorneoContext';
import { colores, fuentes } from '@/theme/tema';

export function Herramientas() {
  const { torneo, exportarJSON, importarJSON, borrarTodo, avisar } = useTorneo();
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [importando, setImportando] = useState(false);
  const [texto, setTexto] = useState('');

  const exportar = async () => {
    const json = exportarJSON();
    const nombre =
      (torneo.titulo || 'tabla').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-') +
      '.json';

    if (Platform.OS === 'web') {
      // Navegador: descarga directa del archivo
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = nombre;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      return;
    }
    try {
      await Share.share({ title: nombre, message: json });
    } catch {
      avisar('No se pudo compartir el respaldo.');
    }
  };

  const importar = () => {
    if (importarJSON(texto)) {
      setTexto('');
      setImportando(false);
    }
  };

  return (
    <View style={estilos.contenedor}>
      <View style={estilos.fila}>
        <Boton titulo="Exportar respaldo" variante="fantasma" onPress={exportar} />
        <Boton titulo="Importar respaldo" variante="fantasma" onPress={() => setImportando(true)} />
        <Boton titulo="Vaciar torneo" variante="peligro" onPress={() => setConfirmarBorrado(true)} />
      </View>

      <Confirmacion
        visible={confirmarBorrado}
        mensaje={`¿Vaciar "${torneo.titulo}"? Se borran sus jugadores, partidos, fixture y eliminatoria. Los demás torneos no se tocan.`}
        textoSi="Sí, vaciar"
        alConfirmar={() => {
          borrarTodo();
          setConfirmarBorrado(false);
        }}
        alCancelar={() => setConfirmarBorrado(false)}
      />

      <Text style={estilos.nota}>Todo se guarda solo en este dispositivo. El respaldo exporta el torneo abierto.</Text>

      {/* Cuadro para pegar un respaldo */}
      <Modal
        visible={importando}
        transparent
        animationType="fade"
        onRequestClose={() => setImportando(false)}>
        <View style={estilos.fondo}>
          <View style={estilos.hoja}>
            <Text style={estilos.titulo}>Importar respaldo</Text>
            <Text style={estilos.nota}>
              Pega aquí el texto del respaldo exportado. Se agregará como un torneo nuevo.
            </Text>
            <TextInput
              value={texto}
              onChangeText={setTexto}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              placeholder='{"titulo": "...", "equipos": [...]}'
              placeholderTextColor={colores.apagado}
              accessibilityLabel="Texto del respaldo"
              style={estilos.area}
            />
            <View style={estilos.fila}>
              <Boton titulo="Importar" onPress={importar} deshabilitado={!texto.trim()} />
              <Boton titulo="Cancelar" variante="fantasma" onPress={() => setImportando(false)} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const estilos = StyleSheet.create({
  contenedor: { marginTop: 26 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 10 },
  fondo: { flex: 1, backgroundColor: '#050811f2', justifyContent: 'center', padding: 20 },
  hoja: {
    backgroundColor: colores.panel2,
    borderWidth: 1,
    borderColor: colores.linea,
    padding: 16,
    gap: 8,
    width: '100%',
    maxWidth: 560,
    alignSelf: 'center',
  },
  titulo: {
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 26,
    color: colores.tinta,
    textTransform: 'uppercase',
  },
  area: {
    minHeight: 160,
    maxHeight: 300,
    borderWidth: 1,
    borderColor: colores.linea,
    backgroundColor: colores.fondo,
    color: colores.tinta,
    fontFamily: Platform.select({ ios: 'Menlo', default: 'monospace' }),
    fontSize: 12,
    padding: 10,
    textAlignVertical: 'top',
    marginBottom: 6,
  },
});
