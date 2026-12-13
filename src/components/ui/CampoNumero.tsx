/**
 * Campo numérico que confirma el valor al terminar de editar.
 *
 * Mientras escribes, el texto vive solo dentro del campo; al salir del campo
 * (o apretar "Listo" en el teclado) se llama `alConfirmar`. Así la tabla no
 * se reordena a mitad de escritura (igual que el HTML original).
 */
import { useState } from 'react';
import { StyleSheet, TextInput, type StyleProp, type TextStyle } from 'react-native';

import { alfa, useEstilos, type Colores, type Fuentes, type Forma } from '@/theme/tema';

type Props = {
  /** Valor guardado. '' = vacío (sin resultado). */
  valor: number | '';
  alConfirmar: (texto: string) => void;
  etiqueta: string;
  deshabilitado?: boolean;
  estilo?: StyleProp<TextStyle>;
};

export function CampoNumero({ valor, alConfirmar, etiqueta, deshabilitado, estilo }: Props) {
  const estilos = useEstilos(crearEstilos);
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
  const estilos = useEstilos(crearEstilos);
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

const crearEstilos = (colores: Colores, fuentes: Fuentes, forma: Forma) => StyleSheet.create({
  campo: {
    width: 52,
    height: 40,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: alfa(colores.contraste, '0a'),
    color: colores.tinta,
    textAlign: 'center',
    fontFamily: fuentes.texto,
    fontSize: 16,
    padding: 0,
    ...forma.esquinas(6),
  },
  deshabilitado: { opacity: 0.35 },
  gol: {
    width: 68,
    height: 60,
    // En Claro/Oscuro la casilla blanca lleva borde (en el claro se perdería contra el panel)
    ...(forma.redondeada ? { borderWidth: 1, borderColor: colores.linea } : null),
    backgroundColor: colores.golFondo,
    color: colores.golTexto,
    textAlign: 'center',
    fontFamily: fuentes.condensadaNegra,
    fontStyle: fuentes.cursiva,
    fontSize: 34,
    lineHeight: 40,
    padding: 0,
    ...forma.esquinas(10),
  },
  golCompacto: { width: 58, height: 48, fontSize: 28, lineHeight: 34 },
});
