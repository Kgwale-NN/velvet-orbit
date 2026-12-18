import { useEffect, useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import BackButton from '../components/BackButton';
import OrderCard from '../components/OrderCard';
import AppButton from '../components/AppButton';
import { request } from '../services/api';
import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import type { MenuItem, PastOrder } from '../types/models';
import { orderTab, orderTabs, type OrderTab } from '../utils/orderHistory';

type Props = {
  menu: MenuItem[];
  token: string;
  onClose: () => void;
  onExpired: () => void;
};

export default function OrderHistoryScreen({ menu, token, onClose, onExpired }: Props) {
  const [orders, setOrders] = useState<PastOrder[]>([]);
  const [tab, setTab] = useState<OrderTab | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const selected = tab ?? 'Upcoming orders';
  const upcoming = selected === 'Upcoming orders';

  useEffect(() => {
    let active = true;
    async function loadOrders() {
      const result = await request<{ orders: PastOrder[] }>('/orders', null, token);
      if (!active) return;
      if (result.expired) return onExpired();
      setError(result.error || '');
      if ('orders' in result) {
        const history = result.orders;
        setOrders(history);
        // Open past orders first when there are no active deliveries.
        const pastOnly = history.length > 0 && history.every(order => orderTab(order.status) === 'Past orders');
        setTab(current => current ?? (pastOnly ? 'Past orders' : 'Upcoming orders'));
      }
      setLoading(false);
    }

    if (loading) loadOrders();
    return () => { active = false; };
  }, [loading, token]);

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <BackButton onPress={onClose} />
          <Text accessibilityRole="header" style={styles.title}>My orders</Text>
        </View>
        <View style={styles.tabs}>
          {orderTabs.map(label => (
            <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected: label === selected }}
              style={[styles.tab, selected === label && styles.active]} onPress={() => setTab(label)}>
              <Text style={[styles.label, selected === label && styles.chosen]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        <FlatList
          key={selected}
          data={orders.filter(order => orderTab(order.status) === selected)}
          keyExtractor={order => order.number}
          refreshing={loading}
          onRefresh={() => setLoading(true)}
          contentContainerStyle={styles.content}
          ListHeaderComponent={error ? (
            <View style={styles.error}>
              <Text accessibilityRole="alert" style={styles.message}>{error}</Text>
              <AppButton title="Try again" disabled={loading} onPress={() => setLoading(true)} />
            </View>
          ) : undefined}
          ListEmptyComponent={!loading && !error ? (
            <View style={styles.empty}>
              <View style={styles.icon}>
                <SymbolView name={{ ios: 'bag', android: 'shopping_bag', web: 'shopping_bag' }}
                  size={36} tintColor={colors.text} />
              </View>
              <Text style={styles.heading}>{upcoming ? 'No upcoming orders' : 'No past orders yet'}</Text>
              <Text style={styles.message}>{upcoming
                ? 'Your next order will appear here so you can follow its progress.'
                : 'Delivered and cancelled orders will appear here.'}</Text>
              <AppButton title="Browse menu" onPress={onClose} />
            </View>
          ) : undefined}
          renderItem={({ item }) => (
            <OrderCard order={item} photo={menu.find(dish => dish.id === item.meals[0]?.itemId)?.image} />
          )}
        />
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  title: { flex: 1, marginRight: 52, textAlign: 'center', color: colors.text, fontFamily: displayFont, fontSize: 21 },
  tabs: { flexDirection: 'row', borderColor: '#EEE', borderTopWidth: 1, borderBottomWidth: 1 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 15,
    borderBottomWidth: 3, borderColor: 'transparent' },
  active: { borderColor: colors.pink },
  label: { fontSize: 15, textAlign: 'center', color: '#625D60' },
  chosen: { fontWeight: '600', color: colors.text },
  content: { flexGrow: 1, alignSelf: 'center', width: '100%', maxWidth: 620, padding: 16, gap: 14 },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingVertical: 32, gap: 12 },
  icon: { backgroundColor: '#FCEEF2', width: 82, height: 82, borderRadius: 41,
    alignItems: 'center', justifyContent: 'center' },
  heading: { textAlign: 'center', fontSize: 24, fontFamily: displayFont, color: colors.text },
  message: { textAlign: 'center', color: '#625D60', lineHeight: 21, maxWidth: 275, marginBottom: 8 },
  error: { alignItems: 'center' },
});
