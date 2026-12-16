import { displayFont } from '../theme/fonts';
import type { CartEntry } from '../types/models';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import GlassCard from './GlassCard';
import MealChoices from './MealChoices';
import QuantitySelector from './QuantitySelector';
import { colors } from '../theme/colors';

type Props = {
  meal: CartEntry;
  onEdit: () => void;
  onRemove: () => void;
  onQuantityChange: (quantity: number) => void;
};

export default function CartItem({ meal, onEdit, onRemove, onQuantityChange }: Props) {
  const { item, quantity, unitPrice } = meal;

  return (
    <GlassCard>
      <View style={styles.row}>
        <Image source={item.image} style={styles.photo} />
        <View style={styles.info}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.text}>R{unitPrice} each</Text>
        </View>
      </View>

      <MealChoices meal={meal} />

      <View style={styles.row}>
        <QuantitySelector quantity={quantity} onChange={onQuantityChange} />
        <Text style={styles.name}>R{quantity * unitPrice}</Text>
      </View>
      <View style={styles.actions}>
        <Pressable accessibilityRole="button" accessibilityLabel={`Edit ${item.name}`} onPress={onEdit}>
          <Text style={styles.edit}>Edit meal</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${item.name}`} onPress={onRemove}>
          <Text style={styles.remove}>Remove</Text>
        </Pressable>
      </View>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },
  photo: { width: 78, height: 78, borderRadius: 20 },
  info: { flex: 1, minWidth: 100, gap: 4 },
  name: { fontFamily: displayFont, fontSize: 18, color: colors.text },
  text: { color: colors.text, fontSize: 15, lineHeight: 21 },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    borderTopWidth: 1,
    borderColor: colors.border,
  },
  edit: { color: colors.text, fontWeight: '700', paddingVertical: 14 },
  remove: { color: colors.danger, fontWeight: '700', paddingVertical: 14 },
});
