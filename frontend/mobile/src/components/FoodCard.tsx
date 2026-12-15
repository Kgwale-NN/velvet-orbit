import type { MenuItem } from '../types/models';
import { Image, StyleSheet, Text, View } from 'react-native';
import AppButton from './AppButton';
import GlassCard from './GlassCard';
import { colors } from '../theme/colors';

type Props = {
  item: MenuItem;
  onView?: (item: MenuItem) => void;
};

export default function FoodCard({ item, onView }: Props) {
  return (
    <GlassCard>
      <Image source={item.image} style={styles.photo} accessibilityLabel={item.name} />
      <View style={styles.row}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>R{item.price}</Text>
      </View>
      <Text style={styles.description}>{item.description}</Text>
      {onView && (
        <AppButton title="View item" onPress={() => onView(item)} />
      )}
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  photo: { width: '100%', aspectRatio: 1.5, borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  name: { flexGrow: 1, flexShrink: 1, color: colors.text, fontSize: 22, fontWeight: '800' },
  price: { color: colors.accent, fontWeight: '700', fontSize: 20 },
  description: { color: colors.text, fontSize: 16, lineHeight: 23 },
});
