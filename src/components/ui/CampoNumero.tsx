/**
 * Campo numérico que confirma el valor al terminar de editar.
 *
 * Mientras escribes, el texto vive solo dentro del campo; al salir del campo
 * (o apretar "Listo" en el teclado) se llama `alConfirmar`. Así la tabla no
 * se reordena a mitad de escritura (igual que el HTML original).
 */
import { useState } from 'react';
import { StyleSheet, TextInput, type StyleProp, type TextStyle } from 'react-native';

import { colores, fuentes } from '@/theme/tema';

type Props = {
  /** Valor guardado. '' = vacío (sin resultado). */
  valor: number | '';
  alConfirmar: (texto: string) => void;
  etiqueta: string;
  deshabilitado?: boolean;
  estilo?: StyleProp<TextStyle>;
};

export function CampoNumero({ valor, alConfirmar, etiqueta, deshabilitado, estilo }: Props) {
  const externo = String(valor);
  const [texto, setTexto] = useState(externo);
  const [editando, setEditando] = useState(false);

  // Si el valor cambia desde afuera (p. ej. al deshacer un partido) y no
  // estamos escribiendo, mostramos el valor nuevo.
  const mostrado = editando ? texto : externo;

  const confirmar = () => {
    setEditando(false);
    if (texto !== externo) alConfirmar(texto);
  };

  return (
    <TextInput
      value={mostrado}
      onFocus={() => {
        setTexto(externo);
        setEditando(true);
      }}
      onChangeText={(t) => setTexto(t.replace(/[^0-9]/g, '').slice(0, 4))}
      // "Listo" en el teclado quita el foco, así que basta con onBlur
      onBlur={confirmar}
      keyboardType="number-pad"
      returnKeyType="done"
      selectTextOnFocus
      editable={!deshabilitado}
      accessibilityLabel={etiqueta}
      style={[estilos.campo, deshabilitado && estilos.deshabilitado, estilo]}
    />
  );
}

/**
 * Campo de goles grande y blanco, controlado por el padre
 * (para los marcadores "Local VS Visita").
 */
export function CampoGol({
  valor,
  onChange,
  etiqueta,
  onSubmit,
  compacto,
}: {
  valor: string;
  onChange: (t: string) => void;
  etiqueta: string;
  onSubmit?: () => void;
  /** Versión más baja para pantallas angostas. */
  compacto?: boolean;
}) {
  return (
    <TextInput
      value={valor}
      onChangeText={(t) => onChange(t.replace(/[^0-9]/g, '').slice(0, 2))}
      keyboardType="number-pad"
      returnKeyType="done"
      selectTextOnFocus
      onSubmitEditing={onSubmit}
      accessibilityLabel={etiqueta}
      style={[estilos.gol, compacto && estilos.golCompacto]}
    />
  );
}

const estilos = StyleSheet.create({
  campo: {
    width: 52,
    height: 40,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: '#ffffff0a',
    color: colores.tinta,
    textAlign: 'center',
    fontFamily: fuentes.texto,
    fontSize: 16,
    padding: 0,
    borderTopLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  deshabilitado: { opacity: 0.35 },
  gol: {
    width: 68,
    height: 60,
    backgroundColor: colores.blanco,
    color: colores.textoSobreAcento,
    textAlign: 'center',
    fontFamily: fuentes.condensadaNegra,
    fontStyle: 'italic',
    fontSize: 34,
    lineHeight: 40,
    padding: 0,
    borderTopLeftRadius: 10,
    borderBottomRightRadius: 10,
  },
  golCompacto: { width: 58, height: 48, fontSize: 28, lineHeight: 34 },
});
