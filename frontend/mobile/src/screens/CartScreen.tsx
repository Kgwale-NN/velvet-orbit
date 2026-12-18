import BackButton from '../components/BackButton';
import { displayFont } from '../theme/fonts';
import type { Meal, CartEntry, Session, PendingOrder } from '../types/models';
import { useEffect, useState } from 'react';
import { Alert, FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import CartItem from '../components/CartItem';
import EmptyCart from '../components/EmptyCart';
import { colors } from '../theme/colors';
import { getCartTotal, removeMeal, restoreMeal, updateMeal } from '../utils/cart';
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
  const count = cart.reduce((sum, meal) => sum + meal.quantity, 0);
  const [removed, setRemoved] = useState<{ meal: CartEntry; index: number } | null>(null);

  useEffect(() => {
    if (!removed) return;
    const timer = setTimeout(() => setRemoved(null), 7000);
    return () => clearTimeout(timer);
  }, [removed]);

  function undoRemoval() {
    if (!removed) return;
    setCart(current => restoreMeal(current, removed.meal, removed.index));
    setRemoved(null);
  }

  function saveChanges(changes: Meal) {
    if (!editing) return;
    setCart(current => updateMeal(current, editing.id, changes));
    setEditing(null);
  }

  function confirmClear() {
    Alert.alert('Clear your cart?', 'This removes all meals and their extras.', [
      { text: 'Keep meals', style: 'cancel' },
      { text: 'Clear cart', style: 'destructive', onPress: () => { setRemoved(null); setCart([]); } },
    ]);
  }

  async function requestCheckout() {
    setRemoved(null);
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
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <View style={styles.edge}>
            <BackButton onPress={onClose} disabled={checking} />
          </View>
          <View accessible accessibilityRole="header" style={styles.titleRow}
            accessibilityLabel={empty ? 'Your cart' : `Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
            <Text style={styles.title}>{empty ? 'Your cart' : 'Cart'}</Text>
            {!empty && <Text style={styles.count}>{count}</Text>}
          </View>
          <View style={styles.edge}>
            {!empty && (
              <Pressable accessibilityRole="button" accessibilityLabel="Clear cart"
                disabled={checking} onPress={confirmClear} style={styles.clear}>
                <Text style={styles.link}>Clear</Text>
              </Pressable>
            )}
          </View>
        </View>
        <FlatList
          pointerEvents={checking ? 'none' : 'auto'}
          style={styles.list}
          data={cart}
          keyExtractor={meal => String(meal.id)}
          contentContainerStyle={empty ? styles.emptyList : styles.content}
          ListEmptyComponent={<EmptyCart onBrowse={onClose} />}
          ItemSeparatorComponent={() => <View style={styles.divider} />}
          renderItem={({ item: meal, index }) => (
            <CartItem
              meal={meal}
              onEdit={() => setEditing(meal)}
              onRemove={() => {
                setRemoved({ meal, index });
                setCart(current => removeMeal(current, meal.id));
              }}
              onQuantityChange={quantity =>
                setCart(current => updateMeal(current, meal.id, { quantity }))
              }
            />
          )}
        />
        {removed && (
          <View style={styles.notice}>
            <SymbolView name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={16} tintColor={colors.text} />
            <Text accessibilityLiveRegion="polite" style={styles.message}>Item removed</Text>
            <Pressable accessibilityRole="button" accessibilityLabel={`Undo removal of ${removed.meal.item.name}`}
              style={styles.undo} onPress={undoRemoval}>
              <Text style={styles.link}>Undo</Text>
            </Pressable>
          </View>
        )}
        {!empty && (
          <View style={styles.footer}>
            <View style={styles.row}>
              <Text style={styles.total}>Total</Text>
              <Text accessibilityLiveRegion="polite" style={styles.amount}>R{total}</Text>
            </View>
            <View style={styles.row}>
              <Pressable accessibilityRole="button" accessibilityLabel="Add more meals"
                disabled={checking} onPress={onClose} style={({ pressed }) => [styles.bag, pressed && styles.pressed]}>
                <SymbolView name={{ ios: 'bag.badge.plus', android: 'add_shopping_cart', web: 'add_shopping_cart' }}
                  size={22} tintColor={colors.text} />
              </Pressable>
              <AppButton title={checking ? 'Loading…' : checkoutTitle} style={styles.checkout}
                disabled={checking} onPress={requestCheckout} />
            </View>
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
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.white, width: '100%' },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 60,
    borderBottomWidth: StyleSheet.hairlineWidth, borderColor: '#E0DEE0' },
  edge: { width: 80 },
  titleRow: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  title: { textAlign: 'center', color: colors.text, fontFamily: displayFont, fontSize: 21 },
  count: { minWidth: 24, paddingHorizontal: 7, lineHeight: 24, textAlign: 'center', fontWeight: '700',
    fontSize: 13, color: colors.text, backgroundColor: colors.pink, borderRadius: 12, overflow: 'hidden' },
  clear: { alignSelf: 'flex-end', paddingHorizontal: 18, paddingVertical: 14 },
  link: { color: colors.text, fontSize: 14, textDecorationLine: 'underline' },
  list: { flex: 1 },
  emptyList: { flexGrow: 1, justifyContent: 'center' },
  content: { paddingHorizontal: 18, alignSelf: 'center', width: '100%', maxWidth: 620 },
  divider: { height: 1, backgroundColor: '#EFEDEF' },
  notice: { marginHorizontal: 18, marginVertical: 10, paddingLeft: 14, borderRadius: 12,
    flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#FCEEF2' },
  message: { flex: 1, fontSize: 14, fontWeight: '600', color: colors.text },
  undo: { padding: 16 },
  footer: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: '#DBD9DB',
    paddingHorizontal: 20, paddingTop: 18, paddingBottom: 12, gap: 18 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12,
    width: '100%', maxWidth: 584, alignSelf: 'center' },
  total: { fontSize: 17, fontWeight: '600', color: colors.text },
  amount: { fontSize: 20, fontWeight: '700', color: colors.text, fontVariant: ['tabular-nums'] },
  bag: { width: 46, height: 46, borderRadius: 23, borderColor: colors.pink, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: '#FCEEF2' },
  checkout: { flex: 1 },
});
