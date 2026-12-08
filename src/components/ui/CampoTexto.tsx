/**
 * Campo de texto que confirma al terminar de editar (al salir del campo o
 * apretar "Listo"), igual que `CampoNumero` pero para texto libre.
 *
 * Si `alConfirmar` devuelve false (p. ej. nombre repetido), el campo vuelve
 * a mostrar el valor guardado.
 */
import { useState } from 'react';
import { TextInput, type StyleProp, type TextStyle } from 'react-native';

type Props = {
  valor: string;
  max: number;
  etiqueta: string;
  marcador?: string;
  alConfirmar: (v: string) => boolean | void;
  estilo?: StyleProp<TextStyle>;
};

export function CampoTexto({ valor, max, etiqueta, marcador, alConfirmar, estilo }: Props) {
  // null = no se está editando (se muestra el valor guardado)
  const [texto, setTexto] = useState<string | null>(null);

  return (
    <TextInput
      value={texto ?? valor}
      onFocus={() => setTexto(valor)}
      onChangeText={setTexto}
      onBlur={() => {
        if (texto !== null && texto.trim() !== valor) alConfirmar(texto);
        setTexto(null);
      }}
      maxLength={max}
      placeholder={marcador}
      placeholderTextColor="#8796b8aa"
      autoCorrect={false}
      returnKeyType="done"
      accessibilityLabel={etiqueta}
      style={estilo}
    />
  );
}
