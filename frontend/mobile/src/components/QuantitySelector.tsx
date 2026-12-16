import { control } from '../theme/controls';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  quantity: number;
  onChange: (quantity: number) => void;
};

export default function QuantitySelector({ quantity, onChange }: Props) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        disabled={quantity === 1}
        style={[styles.button, quantity === 1 && styles.disabled]}
        onPress={() => onChange(quantity - 1)}
      >
        <Text style={styles.symbol}>−</Text>
      </Pressable>
      <Text style={styles.number} accessibilityLabel={`Quantity ${quantity}`}>
        {quantity}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        style={styles.button}
        onPress={() => onChange(quantity + 1)}
      >
        <Text style={styles.symbol}>+</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  number: { color: colors.text, fontSize: 20, fontWeight: '700' },
  button: {
    backgroundColor: colors.pink,
    ...control,
    width: control.minHeight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: { opacity: 0.45 },
  symbol: { fontSize: 24, color: colors.text },
});
