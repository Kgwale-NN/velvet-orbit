import BackButton from '../components/BackButton';
import { displayFont } from '../theme/fonts';
import type { Meal, CartEntry, Session, PendingOrder } from '../types/models';
import { useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import CartItem from '../components/CartItem';
import EmptyCart from '../components/EmptyCart';
import { colors } from '../theme/colors';
import { getCartTotal, removeMeal, updateMeal } from '../utils/cart';
import ItemScreen from './ItemScreen';
import AuthScreen from './AuthScreen';
import CheckoutScreen from './CheckoutScreen';
import { getProfile } from '../services/auth';

type Props = {
  cart: CartEntry[];
  setCart: React.Dispatch<React.SetStateAction<CartEntry[]>>;
  onClose: () => void;
  session: Session | null;
  onSignIn: (session: Session) => void;
  onExpired: () => void;
  pendingOrder: React.RefObject<PendingOrder | null>;
};

export default function CartScreen({ cart, setCart, onClose, session, onSignIn, onExpired, pendingOrder }: Props) {
  const [editing, setEditing] = useState<CartEntry | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [checking, setChecking] = useState(false);
  const [checkout, setCheckout] = useState<Session | null>(null);
  const total = getCartTotal(cart);

  function saveChanges(changes: Meal) {
    if (!editing) return;
    setCart(current => updateMeal(current, editing.id, changes));
    setEditing(null);
  }

  function confirmClear() {
    Alert.alert('Clear your cart?', 'This removes all meals and their extras.', [
      { text: 'Keep meals', style: 'cancel' },
      { text: 'Clear cart', style: 'destructive', onPress: () => setCart([]) },
    ]);
  }

  async function requestCheckout() {
    if (!session) {
      setShowAuth(true);
      return;
    }
    setChecking(true);
    const result = await getProfile(session.token);
    setChecking(false);
    if (result.expired) return onExpired();
    if (!('user' in result)) return Alert.alert('Cannot open checkout', result.error);
    setCheckout({ token: session.token, user: result.user });
  }

  const checkoutTitle = session ? 'Checkout' : 'Sign in to check out';
  const empty = cart.length === 0;

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!checking) onClose(); }}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={[styles.screen, empty && styles.emptyScreen]}>
          <View style={[styles.row, styles.header]} pointerEvents={checking ? 'none' : 'auto'}>
            <BackButton onPress={onClose} disabled={checking} />
            {empty ? (
              <Text style={styles.emptyTitle}>Your cart</Text>
            ) : (
              <Pressable accessibilityRole="button" onPress={confirmClear}>
                <Text style={styles.clear}>Clear cart</Text>
              </Pressable>
            )}
          </View>
          <FlatList
            pointerEvents={checking ? 'none' : 'auto'}
            style={styles.screen}
            data={cart}
            keyExtractor={meal => String(meal.id)}
            contentContainerStyle={empty ? styles.emptyList : styles.list}
            ListHeaderComponent={empty ? undefined : <Text style={styles.heading}>Your cart</Text>}
            ListEmptyComponent={<EmptyCart onBrowse={onClose} />}
            renderItem={({ item: meal }) => (
              <CartItem
                meal={meal}
                onEdit={() => setEditing(meal)}
                onRemove={() => setCart(current => removeMeal(current, meal.id))}
                onQuantityChange={quantity =>
                  setCart(current => updateMeal(current, meal.id, { quantity }))
                }
              />
            )}
          />
          {!empty && (
            <View style={styles.footer}>
              <View style={styles.row}>
                <Text style={styles.total}>Total</Text>
                <Text accessibilityLiveRegion="polite" style={styles.total}>R{total}</Text>
              </View>
              <AppButton title={checking ? 'Loading…' : checkoutTitle}
                disabled={checking} onPress={requestCheckout} />
            </View>
          )}
          {editing && (
            <ItemScreen
              item={editing.item}
              meal={editing}
              onSave={saveChanges}
              onClose={() => setEditing(null)}
            />
          )}
          {showAuth && (
            <AuthScreen onClose={() => setShowAuth(false)} onSuccess={result => {
              onSignIn(result);
              setShowAuth(false);
            }} />
          )}
          {session && checkout?.token === session.token && (
            <CheckoutScreen
              cart={cart}
              user={checkout.user}
              token={session.token}
              pendingOrder={pendingOrder}
              onClose={() => setCheckout(null)}
              onExpired={onExpired}
              onPlaced={() => setCart([])}
              onDone={onClose}
            />
          )}
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  emptyScreen: { backgroundColor: colors.white },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  emptyTitle: { flex: 1, marginRight: 34, textAlign: 'center', color: colors.text, fontFamily: displayFont, fontSize: 18 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    paddingHorizontal: 18,
  },
  header: { paddingLeft: 0 },
  clear: { paddingVertical: 16, fontWeight: '700', color: colors.danger },
  list: { gap: 16, paddingHorizontal: 18, paddingBottom: 20 },
  heading: { color: colors.text, fontSize: 36, fontFamily: displayFont },
  total: { color: colors.text, fontSize: 21, fontWeight: '700' },
  footer: { backgroundColor: colors.glass, padding: 16, gap: 12 },
});
