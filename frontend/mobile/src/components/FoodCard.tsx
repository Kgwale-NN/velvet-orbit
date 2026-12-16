import { displayFont } from '../theme/fonts';
import type { MenuItem } from '../types/models';
import { Image } from 'expo-image';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { photoRatio } from '../utils/photoRatio';
import GlassCard from './GlassCard';
import { colors } from '../theme/colors';

type Props = {
  item: MenuItem;
  onView?: (item: MenuItem) => void;
};

export default function FoodCard({ item, onView }: Props) {
  const photo = (
    <Image source={item.image} contentFit="contain" accessibilityLabel={item.name}
      style={[styles.photo, { aspectRatio: photoRatio(item.image) }]} />
  );

  if (onView) {
    return (
      <Pressable accessibilityRole="button" accessibilityHint="View item and choose extras"
        onPress={() => onView(item)} style={({ pressed }) => [styles.dish, pressed && { opacity: 0.75 }]}>
        {photo}
        <View style={styles.row}>
          <Text style={[styles.name, styles.ink]}>{item.name}</Text>
          <Text style={[styles.price, styles.ink]}>R{item.price}</Text>
        </View>
        <Text style={[styles.description, { color: '#575757' }]}>{item.description}</Text>
      </Pressable>
    );
  }
  return (
    <GlassCard>
      {photo}
      <View style={styles.row}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.price}>R{item.price}</Text>
      </View>
      <Text style={styles.description}>{item.description}</Text>
    </GlassCard>
  );
}

const styles = StyleSheet.create({
  dish: { marginHorizontal: 18, marginBottom: 28, gap: 8 },
  ink: { color: '#111' },
  photo: { width: '100%', borderRadius: 20 },
  row: { flexDirection: 'row', alignItems: 'baseline', gap: 10, flexWrap: 'wrap' },
  name: { flexGrow: 1, flexShrink: 1, color: colors.text, fontSize: 22, fontFamily: displayFont },
  price: { color: colors.text, fontWeight: '700', fontSize: 20 },
  description: { color: colors.text, fontSize: 16, lineHeight: 23 },
});
