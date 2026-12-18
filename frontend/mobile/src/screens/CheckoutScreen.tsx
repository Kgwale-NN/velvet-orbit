import BackButton from '../components/BackButton';
import { displayFont } from '../theme/fonts';
import type { CartEntry, User, PendingOrder, Receipt } from '../types/models';
import { useState } from 'react';
import { Alert, Linking, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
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

const paymentOptions = [{ id: 'paypal', name: 'PayPal Sandbox' }, ...testCards];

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
  const [card, setCard] = useState(paymentOptions.find(option => option.id === user.cardId) ?? paymentOptions[0]);
  const [approval, setApproval] = useState<{ id: string; url: string; details: string } | null>(null);
  const isPayPal = card.id === 'paypal';
  const [busy, setBusy] = useState(false);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const total = getCartTotal(cart);

  const order = buildOrder(cart, address, card.id);
  const details = JSON.stringify([user.uid, order]);
  const pending = approval?.details === details ? approval : null;

  async function openPayPal(url: string) {
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert('Cannot open PayPal', 'Check your browser and try again.');
    }
  }

  async function placeOrder() {
    if (busy || !cart.length) return;
    if (!address.trim()) return Alert.alert('Enter a delivery address.');
    if (pendingOrder.current?.details !== details) {
      const requestId = Date.now() + '-' + Math.random().toString(36).slice(2);
      pendingOrder.current = { details, requestId };
    }

    setBusy(true);
    const result = await submitOrder(token, order, pendingOrder.current.requestId, pending?.id);
    setBusy(false);
    if (result.expired) return onExpired();
    if ('approvalUrl' in result && result.approvalUrl && result.paypalId) {
      setApproval({ id: result.paypalId, url: result.approvalUrl, details });
      return openPayPal(result.approvalUrl);
    }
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
              <BackButton onPress={onClose} label="Back to cart" disabled={busy} />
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
                  <OptionGroup title="Payment method" options={paymentOptions} selected={card} onChange={setCard} />
                  {isPayPal && <Text style={styles.body}>
                    PayPal Sandbox · USD {(total / 20).toFixed(2)} at a test rate of R20 per USD. No real charge.
                  </Text>}
                  {pending && <AppButton title="Reopen PayPal" secondary onPress={() => openPayPal(pending.url)} />}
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
                <Text style={styles.body}>{pending ? 'After approval in PayPal, confirm here to place your order.' :
                  isPayPal ? 'Approve in your browser, then return here.' : 'Test card only. No money will be charged.'}</Text>
                <AppButton title={busy ? 'Please wait…' : pending ? 'Confirm payment' : isPayPal ? 'Continue to PayPal' : 'Place order'} onPress={placeOrder} disabled={busy} />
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
  reset: { paddingVertical: 12, fontWeight: '700', color: colors.text },
  title: { fontSize: 20, fontFamily: displayFont, color: colors.text },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  meal: { borderTopWidth: 1, borderColor: colors.border, paddingTop: 14, gap: 6 },
  name: { flexShrink: 1, fontWeight: '700', fontSize: 16, color: colors.text },
  price: { fontWeight: '700', fontSize: 16, color: colors.text },
  footer: { backgroundColor: colors.glass, padding: 16, gap: 10 },
});
