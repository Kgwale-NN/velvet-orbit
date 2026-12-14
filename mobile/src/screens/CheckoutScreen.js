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

export default function CheckoutScreen({ cart, user, onClose }) {
  // Keep delivery choices for this order separate from the saved profile.
  const [address, setAddress] = useState(user.address);
  const [card, setCard] = useState(testCards.find(option => option.id === user.cardId));
  const total = getCartTotal(cart);

  function previewOrder() {
    if (!address.trim()) return Alert.alert('Enter a delivery address.');
    if (!card) return Alert.alert('Choose a test card.');

    Alert.alert(
      'Order preview',
      `Deliver to ${address.trim()}\n${card.name}\nTotal R${total}\n\nNo order was sent or payment taken.`
    );
  }

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <Pressable accessibilityRole="button" onPress={onClose}>
              <Text style={styles.link}>‹  Back to cart</Text>
            </Pressable>
            <ScrollView style={styles.screen} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Text style={styles.heading}>Checkout</Text>
              <GlassCard>
                <Text style={styles.title}>Delivery</Text>
                <Text style={styles.body}>{user.name} {user.surname} · {user.phone}</Text>
                <FormField label="Drop-off address" value={address} onChangeText={setAddress} multiline />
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
              <Text style={styles.body}>Preview only. No order or payment will be sent.</Text>
              <AppButton title="Place order · Preview" onPress={previewOrder} />
            </View>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { paddingHorizontal: 18, paddingBottom: 20, gap: 16 },
  heading: { fontSize: 34, fontWeight: '800', color: colors.text },
  link: { padding: 16, fontSize: 17, fontWeight: '700', color: colors.plum },
  reset: { paddingVertical: 12, fontWeight: '700', color: colors.plum },
  title: { fontSize: 20, fontWeight: '800', color: colors.text },
  body: { fontSize: 15, lineHeight: 21, color: colors.text },
  row: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 },
  meal: { borderTopWidth: 1, borderColor: colors.white, paddingTop: 14, gap: 6 },
  name: { flexShrink: 1, fontWeight: '700', fontSize: 16, color: colors.text },
  price: { fontWeight: '700', fontSize: 16, color: colors.plum },
  footer: { backgroundColor: colors.glass, padding: 16, gap: 10 },
});
