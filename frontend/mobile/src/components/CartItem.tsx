import type { CartEntry } from '../types/models';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import QuantitySelector from './QuantitySelector';
import { colors } from '../theme/colors';

type Props = {
  meal: CartEntry;
  onEdit: () => void;
  onRemove: () => void;
  onQuantityChange: (quantity: number) => void;
};

export default function CartItem({ meal, onEdit, onRemove, onQuantityChange }: Props) {
  const { item, quantity, unitPrice, side, drink, extras, removed } = meal;
  const details = [
    side?.name, drink?.name, ...extras.map(extra => extra.name),
    ...removed.map(option => 'No ' + option.name),
  ].filter(Boolean).join(' · ');

  return (
    <View style={styles.row}>
      <Image source={item.image} style={styles.photo} resizeMode="cover" />
      <View style={styles.info}>
        <Text style={styles.name}>{item.name}</Text>
        {!!details && <Text style={styles.details}>{details}</Text>}
        <View style={styles.line}>
          <Text style={styles.price}>R{unitPrice * quantity}</Text>
          <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.name}`}
            hitSlop={6} onPress={onEdit} style={styles.edit}>
            <Text style={styles.link}>Edit</Text>
          </Pressable>
        </View>
        <View style={styles.line}>
          <QuantitySelector compact quantity={quantity} onChange={onQuantityChange} />
          <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`}
            onPress={onRemove} style={({ pressed }) => [styles.trash, pressed && styles.pressed]}>
            <SymbolView name={{ ios: 'trash', android: 'delete_outline', web: 'delete_outline' }}
              size={20} tintColor={colors.text} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 16, paddingVertical: 20, alignItems: 'flex-start' },
  photo: { width: '34%', maxWidth: 134, aspectRatio: 1, borderRadius: 12, backgroundColor: '#F6F6F6' },
  info: { flex: 1, gap: 4 },
  name: { fontSize: 17, lineHeight: 22, fontWeight: '600', color: colors.text },
  details: { fontSize: 13, lineHeight: 18, color: '#626065' },
  price: { fontSize: 16, fontWeight: '600', color: colors.text, fontVariant: ['tabular-nums'] },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  edit: { minWidth: 40, alignItems: 'center', paddingVertical: 8 },
  link: { fontSize: 13, color: colors.text, textDecorationLine: 'underline' },
  trash: { width: 40, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  pressed: { backgroundColor: '#FCEEF2' },
});
