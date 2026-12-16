import { displayFont } from '../theme/fonts';
import type { PastOrder } from '../types/models';
import { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import GlassCard from '../components/GlassCard';
import MealChoices from '../components/MealChoices';
import { request } from '../services/api';
import { colors } from '../theme/colors';

type Props = {
  token: string;
  onClose: () => void;
  onExpired: () => void;
};

export default function OrderHistoryScreen({ token, onClose, onExpired }: Props) {
  const [orders, setOrders] = useState<PastOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadOrders() {
      const result = await request<{ orders: PastOrder[] }>('/orders', null, token);
      if (!active) return;
      if (result.expired) return onExpired();
      setError(result.error || '');
      if ('orders' in result) setOrders(result.orders);
      setLoading(false);
    }

    if (loading) loadOrders();
    return () => { active = false; };
  }, [loading, token]);

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <Pressable accessibilityRole="button" onPress={onClose}>
            <Text style={styles.link}>‹  Back to menu</Text>
          </Pressable>
          <FlatList
            data={orders}
            keyExtractor={order => order.number}
            refreshing={loading}
            onRefresh={() => setLoading(true)}
            contentContainerStyle={styles.content}
            ListHeaderComponent={
              <View style={styles.stack}>
                <Text style={styles.title}>My orders</Text>
                <Text style={styles.body}>Pull down to refresh your order status.</Text>
                {error !== '' && <Text style={styles.error}>{error}</Text>}
              </View>
            }
            ListEmptyComponent={!loading && !error ? <Text style={styles.body}>No orders yet.</Text> : undefined}
            renderItem={({ item: order }) => (
              <GlassCard>
                <View style={styles.row}>
                  <Text style={styles.bold}>{order.number}</Text>
                  <Text style={styles.badge}>{order.status}</Text>
                </View>
                <Text style={styles.body}>{new Date(order.createdAt).toLocaleString('en-ZA')}</Text>
                {order.meals.map((meal, index) => (
                  <View key={index} style={styles.stack}>
                    <Text style={styles.bold}>{meal.quantity} × {meal.name} · R{meal.quantity * meal.unitPrice}</Text>
                    <MealChoices meal={meal} />
                  </View>
                ))}
                <Text style={styles.body}>Delivery · {order.address}</Text>
                <Text style={styles.bold}>Total R{order.total}</Text>
              </GlassCard>
            )}
          />
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 24, gap: 16 },
  link: { color: colors.text, padding: 16, fontSize: 17, fontWeight: '700' },
  title: { fontSize: 34, color: colors.text, fontFamily: displayFont },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  bold: { fontSize: 17, color: colors.text, fontWeight: '700' },
  badge: { color: colors.text, backgroundColor: colors.pink, padding: 9, borderRadius: 16 },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  stack: { gap: 6 },
  error: { color: colors.danger },
});
