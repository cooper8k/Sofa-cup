/**
 * Opciones de respaldo (pantalla `/respaldo`): exportar e importar un
 * respaldo y vaciar el torneo abierto.
 *
 * - Exportar: crea un archivo `.json` con el torneo abierto. En el teléfono
 *   abre "Compartir" (guárdalo en Drive, Descargas, WhatsApp...); en web se
 *   descarga.
 * - Importar: eliges ese archivo y se agrega como un torneo NUEVO (no pisa
 *   el que está abierto). También se puede pegar el texto del respaldo.
 * - Vaciar torneo: borra jugadores y partidos SOLO del torneo abierto.
 *
 * El manejo de archivos por plataforma está en `@/torneo/respaldo-archivo`.
 */
import { useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Boton } from '@/components/ui/Boton';
import { Confirmacion } from '@/components/ui/Confirmacion';
import { Tarjeta } from '@/components/ui/Tarjeta';
import { elegirArchivo, exportarArchivo } from '@/torneo/respaldo-archivo';
import { useTorneo } from '@/torneo/TorneoContext';
import { useColores, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';
import { useTextos } from '@/idioma/idioma';

/** "Copa Psicola" → "sofa-cup-Copa-Psicola-2026-12-08.json" */
function nombreDeArchivo(titulo: string): string {
  const limpio = (titulo || 'torneo').replace(/[^\p{L}\p{N} _-]/gu, '').trim().replace(/\s+/g, '-');
  const fecha = new Date().toISOString().slice(0, 10);
  return `sofa-cup-${limpio}-${fecha}.json`;
}

export function Herramientas() {
  const colores = useColores();
  const estilos = useEstilos(crearEstilos);
  const { torneo, exportarJSON, importarJSON, borrarTodo, avisar } = useTorneo();
  const tx = useTextos();
  const [confirmarBorrado, setConfirmarBorrado] = useState(false);
  const [pegando, setPegando] = useState(false); // cuadro "pegar texto" abierto
  const [ocupado, setOcupado] = useState(false); // evita tocar dos veces
  const [texto, setTexto] = useState('');
  const [errorPegado, setErrorPegado] = useState(''); // error visible dentro del Modal

  const exportar = async () => {
    setOcupado(true);
    try {
      await exportarArchivo(exportarJSON(), nombreDeArchivo(torneo.titulo));
      if (Platform.OS === 'web') avisar(tx.respaldo.descargado);
    } catch {
      avisar(tx.respaldo.noSeCreo);
    } finally {
      setOcupado(false);
    }
  };

  const importarDesdeArchivo = async () => {
    setOcupado(true);
    let contenido: string | null = null;
    try {
      contenido = await elegirArchivo();
    } catch (error) {
      // Se muestra el motivo real (y queda en la consola de Expo) para poder diagnosticarlo
      const motivo = error instanceof Error ? error.message : String(error);
      console.warn('[Importar respaldo] No se pudo leer el archivo:', error);
      avisar(tx.respaldo.noSeLeyo(motivo));
    } finally {
      setOcupado(false);
    }
    // La importación va aparte: sus errores ya los avisa `importarJSON`
    if (contenido !== null) importarJSON(contenido);
  };

  const cerrarPegado = () => {
    setPegando(false);
    setErrorPegado('');
  };

  const importarTexto = () => {
    const error = importarJSON(texto);
    if (error) {
      // El aviso normal queda tapado por el Modal: se muestra aquí adentro
      setErrorPegado(error);
    } else {
      setTexto('');
      cerrarPegado();
    }
  };

  return (
    <View style={estilos.contenedor}>
      <Tarjeta titulo={tx.respaldo.exportar}>
        <Text style={estilos.texto}>
          {tx.respaldo.exportarTexto(torneo.titulo)}
          {Platform.OS === 'web' ? tx.respaldo.web : tx.respaldo.movil}
        </Text>
        <Boton titulo={tx.respaldo.exportarBoton} onPress={exportar} deshabilitado={ocupado} />
      </Tarjeta>

      <Tarjeta titulo={tx.respaldo.importar}>
        <Text style={estilos.texto}>
          {tx.respaldo.importarTexto}
        </Text>
        <Boton
          titulo={tx.respaldo.importarBoton}
          variante="fantasma"
          onPress={importarDesdeArchivo}
          deshabilitado={ocupado}
        />
        {/* Alternativa: pegar el texto de un respaldo (p. ej. si llegó como mensaje) */}
        <Pressable onPress={() => setPegando(true)} accessibilityRole="button" style={estilos.enlace}>
          <Text style={estilos.enlaceTexto}>{tx.respaldo.comoTexto}</Text>
        </Pressable>
      </Tarjeta>

      <Tarjeta titulo={tx.respaldo.vaciar}>
        <Text style={estilos.texto}>
          {tx.respaldo.vaciarTexto(torneo.titulo)}
        </Text>
        <Boton titulo={tx.respaldo.vaciar} variante="peligro" onPress={() => setConfirmarBorrado(true)} />
      </Tarjeta>

      <Confirmacion
        visible={confirmarBorrado}
        mensaje={tx.respaldo.vaciarConfirmar(torneo.titulo)}
        textoSi={tx.respaldo.siVaciar}
        alConfirmar={() => {
          borrarTodo();
          setConfirmarBorrado(false);
        }}
        alCancelar={() => setConfirmarBorrado(false)}
      />

      <Text style={estilos.nota}>
        {tx.respaldo.nota}
      </Text>

      {/* Cuadro para pegar un respaldo en texto */}
      <Modal
        visible={pegando}
        transparent
        animationType="fade"
        onRequestClose={cerrarPegado}>
        <View style={estilos.fondo}>
          <View style={estilos.hoja}>
            <Text style={estilos.titulo}>{tx.respaldo.pegar}</Text>
            <Text style={estilos.nota}>
              {tx.respaldo.pegarNota}
            </Text>
            <TextInput
              value={texto}
              onChangeText={(v) => {
                setTexto(v);
                setErrorPegado('');
              }}
              multiline
              autoCorrect={false}
              autoCapitalize="none"
              placeholder='{"titulo": "...", "equipos": [...]}'
              placeholderTextColor={colores.apagado}
              accessibilityLabel={tx.respaldo.textoEtiqueta}
              style={estilos.area}
            />
            {!!errorPegado && (
              <Text style={estilos.error} accessibilityLiveRegion="polite">
                {errorPegado}
              </Text>
            )}
            <View style={estilos.fila}>
              <Boton titulo={tx.respaldo.importar} onPress={importarTexto} deshabilitado={!texto.trim()} />
              <Boton titulo={tx.comun.cancelar} variante="fantasma" onPress={cerrarPegado} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  contenedor: { gap: 14 },
  texto: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 15, marginBottom: 12 },
  fila: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  nota: { color: colores.apagado, fontFamily: fuentes.texto, fontSize: 14, marginTop: 10 },
  error: { color: colores.magenta, fontFamily: fuentes.textoSemi, fontSize: 14 },
  enlace: { alignSelf: 'flex-start', paddingVertical: 8, marginTop: 4 },
  enlaceTexto: {
    color: colores.cian,
    fontFamily: fuentes.texto,
    fontSize: 14,
    textDecorationLine: 'underline',
  },
  fondo: { flex: 1, backgroundColor: colores.velo, justifyContent: 'center', padding: 20 },
  hoja: {
    borderRadius: forma.suave(12),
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
    fontStyle: fuentes.cursiva,
    fontSize: 26,
    color: colores.tinta,
    textTransform: fuentes.mayusculas,
  },
  area: {
    borderRadius: forma.suave(8),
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
