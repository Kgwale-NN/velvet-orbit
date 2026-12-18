import { control } from '../theme/controls';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  quantity: number;
  compact?: boolean;
  onChange: (quantity: number) => void;
};

export default function QuantitySelector({ quantity, onChange, compact = false }: Props) {
  return (
    <View style={[styles.row, compact && styles.tight]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Decrease quantity"
        disabled={quantity === 1}
        hitSlop={compact ? 5 : 0}
        style={[styles.button, compact && styles.circle, quantity === 1 && styles.disabled]}
        onPress={() => onChange(quantity - 1)}
      >
        <Text style={[styles.symbol, compact && styles.small]}>−</Text>
      </Pressable>
      <Text style={[styles.number, compact && styles.count]} accessibilityLabel={`Quantity ${quantity}`}>
        {quantity}
      </Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Increase quantity"
        hitSlop={compact ? 5 : 0}
        style={[styles.button, compact && styles.circle]}
        onPress={() => onChange(quantity + 1)}
      >
        <Text style={[styles.symbol, compact && styles.small]}>+</Text>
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
  tight: { gap: 6, minHeight: 44 },
  circle: { minHeight: 34, width: 34, borderRadius: 17, backgroundColor: colors.white,
    borderWidth: 1, borderColor: '#DDDCE0' },
  count: { minWidth: 32, textAlign: 'center', fontSize: 15, fontWeight: '500',
    paddingVertical: 7, borderWidth: 1, borderColor: '#EAE9EB', borderRadius: 8 },
  small: { fontSize: 19 },
  disabled: { opacity: 0.45 },
  symbol: { fontSize: 24, color: colors.text },
});
