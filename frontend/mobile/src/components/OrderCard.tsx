import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import type { PastOrder } from '../types/models';
import { colors } from '../theme/colors';
import { itemCountLabel } from '../utils/orderHistory';
import MealChoices from './MealChoices';

type Props = { order: PastOrder; photo?: number };

function orderDate(createdAt: string) {
  const date = new Date(createdAt);
  const day = date.toDateString() === new Date().toDateString() ? 'Today'
    : date.toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' });
  return day + ', ' + date.toLocaleTimeString('en-ZA', { hour: '2-digit', minute: '2-digit' });
}

export default function OrderCard({ order, photo }: Props) {
  const [expanded, setExpanded] = useState(false);
  const first = order.meals[0];

  return (
    <View style={styles.card}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded }}
        accessibilityHint={expanded ? 'Hide receipt' : 'Show full receipt'}
        onPress={() => setExpanded(!expanded)}
        style={({ pressed }) => [styles.summary, pressed && styles.pressed]}>
        <View style={styles.row}>
          <View style={styles.photo}>
            {photo ? <Image source={photo} style={StyleSheet.absoluteFill} /> :
              <SymbolView name={{ ios: 'fork.knife', android: 'restaurant', web: 'restaurant' }}
                size={24} tintColor={colors.text} />}
          </View>
          <View style={styles.info}>
            <View style={styles.line}>
              <Text style={styles.name} numberOfLines={2}>{first?.name || order.number}</Text>
              <Text style={[styles.badge, order.status === 'Cancelled' && styles.cancelled]}>{order.status}</Text>
            </View>
            <Text style={styles.muted}>{orderDate(order.createdAt)}</Text>
          </View>
        </View>
        <View style={styles.line}>
          <Text style={styles.muted}>{order.number} · {itemCountLabel(order.meals)}</Text>
          <View style={styles.row}>
            <Text style={styles.total}>R{order.total}</Text>
            <SymbolView name={expanded
              ? { ios: 'chevron.up', android: 'expand_less', web: 'expand_less' }
              : { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
              size={16} tintColor={colors.text} />
          </View>
        </View>
      </Pressable>
      {expanded && (
        <View style={styles.receipt}>
          {order.meals.map((meal, index) => (
            <View key={index} style={styles.meal}>
              <View style={styles.line}>
                <Text style={styles.name}>{meal.quantity} × {meal.name}</Text>
                <Text style={styles.total}>R{meal.quantity * meal.unitPrice}</Text>
              </View>
              <MealChoices meal={meal} />
            </View>
          ))}
          <Text style={styles.muted}>Delivery · {order.address}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderRadius: 18, borderWidth: 1, borderColor: '#E8E5E6', overflow: 'hidden', backgroundColor: colors.white },
  summary: { padding: 14, gap: 16 },
  pressed: { backgroundColor: '#FFF6F8' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  line: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 6, flexWrap: 'wrap' },
  photo: { width: 54, height: 54, borderRadius: 12, overflow: 'hidden', backgroundColor: '#FCEEF2',
    alignItems: 'center', justifyContent: 'center' },
  info: { flex: 1, gap: 5 },
  name: { flexGrow: 1, flexShrink: 1, flexBasis: 105, fontSize: 16, fontWeight: '600', color: colors.text },
  muted: { fontSize: 13, lineHeight: 19, color: '#625D60' },
  badge: { fontSize: 12, fontWeight: '600', color: '#72203D', backgroundColor: '#FCE6ED',
    paddingVertical: 5, paddingHorizontal: 8, borderRadius: 7, overflow: 'hidden' },
  cancelled: { backgroundColor: '#F1F0F1', color: '#524C50' },
  total: { fontSize: 15, fontWeight: '700', color: colors.text },
  receipt: { marginHorizontal: 14, paddingVertical: 14, gap: 12, borderTopWidth: 1, borderColor: '#EEE' },
  meal: { gap: 4 },
});
