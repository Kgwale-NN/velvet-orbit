import { displayFont } from '../theme/fonts';
import type { CartEntry, User, PendingOrder, Receipt } from '../types/models';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import GlassCard from '../components/GlassCard';
import MealChoices from '../components/MealChoices';
import OptionGroup from '../components/OptionGroup';
import { testCards } from '../data/testCards';
import { colors } from '../theme/colors';
import { getCartTotal } from '../utils/cart';
import { buildOrder, submitOrder } from '../services/orders';
import ConfirmationScreen from './ConfirmationScreen';

type Props = {
  cart: CartEntry[];
  user: User;
  token: string;
  pendingOrder: React.RefObject<PendingOrder | null>;
  onClose: () => void;
  onExpired: () => void;
  onPlaced: () => void;
  onDone: () => void;
};

export default function CheckoutScreen({ cart, user, token, pendingOrder, onClose, onExpired, onPlaced, onDone }: Props) {
  // Keep delivery choices for this order separate from the saved profile.
  const [address, setAddress] = useState(user.address);
  const [card, setCard] = useState(testCards.find(option => option.id === user.cardId));
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const total = getCartTotal(cart);

  async function placeOrder() {
    if (busy || !cart.length) return;
    if (!address.trim()) return Alert.alert('Enter a delivery address.');
    if (!card) return Alert.alert('Choose a test card.');

    const order = buildOrder(cart, address, card.id);
    // Keep the same reference when retrying an unchanged order after a timeout.
    const details = JSON.stringify([user.uid, order]);
    if (pendingOrder.current?.details !== details) {
      const requestId = Date.now() + '-' + Math.random().toString(36).slice(2);
      pendingOrder.current = { details, requestId };
    }

    setBusy(true);
    const result = await submitOrder(token, order, pendingOrder.current.requestId);
    setBusy(false);
    if (result.expired) return onExpired();
    if (!('order' in result) || !result.order?.number) {
      return Alert.alert('Order not confirmed', result.error || 'Please retry with the same details.');
    }
    pendingOrder.current = null;
    setReceipt(result.order);
    onPlaced();
  }

  return (
    <Modal animationType="slide" onRequestClose={receipt ? onDone : () => { if (!busy) onClose(); }}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          {receipt ? <ConfirmationScreen order={receipt} onDone={onDone} /> : (
            <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <Pressable accessibilityRole="button" disabled={busy} onPress={onClose}>
                <Text style={styles.link}>‹  Back to cart</Text>
              </Pressable>
              <ScrollView pointerEvents={busy ? 'none' : 'auto'} style={styles.screen}
                contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"
                keyboardDismissMode="on-drag">
                <Text style={styles.heading}>Checkout</Text>
                <GlassCard>
                  <Text style={styles.title}>Delivery</Text>
                  <Text style={styles.body}>{user.name} {user.surname} · {user.phone}</Text>
                  <FormField label="Drop-off address" value={address} onChangeText={setAddress} editable={!busy} multiline />
                  {address !== user.address && (
                    <Pressable accessibilityRole="button" onPress={() => setAddress(user.address)}>
                      <Text style={styles.reset}>Use saved address</Text>
                    </Pressable>
                  )}
                  <Text style={styles.body}>Address and card changes apply to this order only.</Text>
                </GlassCard>

                <GlassCard>
                  <OptionGroup title="Payment method" options={testCards} selected={card} onChange={setCard} />
                </GlassCard>

                <GlassCard>
                  <Text style={styles.title}>Order summary</Text>
                  {cart.map(meal => (
                    <View key={meal.id} style={styles.meal}>
                      <View style={styles.row}>
                        <Text style={styles.name}>{meal.quantity} × {meal.item.name}</Text>
                        <Text style={styles.price}>R{meal.quantity * meal.unitPrice}</Text>
                      </View>
                      <MealChoices meal={meal} />
                    </View>
                  ))}
                </GlassCard>
              </ScrollView>
              <View style={styles.footer}>
                <View style={styles.row}>
                  <Text style={styles.title}>Total</Text>
                  <Text style={styles.title}>R{total}</Text>
                </View>
                <Text style={styles.body}>Demo order. No money will be charged.</Text>
                <AppButton title={busy ? 'Placing order…' : 'Place order'} onPress={placeOrder} disabled={busy} />
              </View>
            </KeyboardAvoidingView>
          )}
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 20, gap: 16 },
  heading: { fontSize: 34, fontFamily: displayFont, color: colors.text },
  link: { padding: 16, fontSize: 17, fontWeight: '700', color: colors.text },
  reset: { paddingVertical: 12, fontWeight: '700', color: colors.text },
  title: { fontSize: 20, fontFamily: displayFont, color: colors.text },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  meal: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 14, gap: 6 },
  name: { flexShrink: 1, fontWeight: '700', fontSize: 16, color: colors.text },
  price: { fontWeight: '700', fontSize: 16, color: colors.text },
  footer: { backgroundColor: colors.glass, padding: 16, gap: 10 },
});
