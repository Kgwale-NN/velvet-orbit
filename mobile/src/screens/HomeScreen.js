import { useEffect, useState } from 'react';
import { Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryFilter from '../components/CategoryFilter';
import FoodCard from '../components/FoodCard';
import { menu } from '../data/menu';
import { colors } from '../theme/colors';
import { addMeal } from '../utils/cart';
import { signOut } from '../services/auth';
import AuthScreen from './AuthScreen';
import CartScreen from './CartScreen';
import ItemScreen from './ItemScreen';
import WelcomeScreen from './WelcomeScreen';

// A Set keeps one copy of each category, even when several meals share it.
const categories = ['All', ...new Set(menu.map(item => item.category))];

export default function HomeScreen() {
  const [category, setCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState(null);
  const [showGuide, setShowGuide] = useState(false);
  const [cart, setCart] = useState([]);
  const [showCart, setShowCart] = useState(false);
  const [session, setSession] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    if (!session) return;
    const timer = setTimeout(() => setSession(null), 60 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [session]);

  function handleAccount() {
    if (!session) {
      setShowAuth(true);
      return;
    }
    setSession(null);
    signOut(session.token).then(result => {
      if (result.error) Alert.alert('Signed out on this device', result.error);
    });
  }

  function addToCart(meal) {
    setCart(current => addMeal(current, meal));
    setSelectedItem(null);
  }

  const itemCount = cart.reduce((count, meal) => count + meal.quantity, 0);

  const visibleItems = category === 'All'
    ? menu
    : menu.filter(item => item.category === category);

  return (
    <LinearGradient colors={colors.background} style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.screen}>
        <FlatList
          contentContainerStyle={styles.menu}
          data={visibleItems}
          keyExtractor={item => item.id}
          ListHeaderComponent={
            <View>
              <View style={styles.row}>
                <Text style={styles.brand}>VELVET ORBIT</Text>
                <Pressable accessibilityRole="button" onPress={() => setShowGuide(true)}>
                  <Text style={styles.guide}>How to order</Text>
                </Pressable>
              </View>
              <View style={styles.row}>
                <Text style={styles.heading}>Our menu</Text>
                <Pressable accessibilityRole="button" onPress={handleAccount}>
                  <Text style={styles.guide}>{session ? 'Sign out' : 'Sign in'}</Text>
                </Pressable>
              </View>
              {session && <Text style={styles.welcome}>Hello, {session.user.name}</Text>}
              <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
            </View>
          }
          renderItem={({ item }) => (
            <FoodCard item={item} onView={setSelectedItem} />
          )}
        />
        {selectedItem && (
          <ItemScreen item={selectedItem} onClose={() => setSelectedItem(null)} onSave={addToCart} />
        )}
        {showGuide && <WelcomeScreen onClose={() => setShowGuide(false)} />}
        <Pressable accessibilityRole="button" onPress={() => setShowCart(true)}>
          <Text accessibilityLiveRegion="polite" style={styles.cart}>
            View cart · {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </Text>
        </Pressable>
        {showCart && (
          <CartScreen cart={cart} setCart={setCart} onClose={() => setShowCart(false)}
            session={session} onSignIn={setSession} />
        )}
        {showAuth && (
          <AuthScreen onClose={() => setShowAuth(false)} onSuccess={result => {
            setSession(result);
            setShowAuth(false);
          }} />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  welcome: { fontSize: 17, color: colors.text },
  cart: {
    backgroundColor: colors.glass,
    color: colors.plum,
    textAlign: 'center',
    fontWeight: '700',
    padding: 16,
  },
  menu: { paddingHorizontal: 18, paddingBottom: 24, gap: 14 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  brand: { color: colors.plum, fontWeight: '800', letterSpacing: 3 },
  guide: { color: colors.plum, paddingVertical: 14, fontWeight: '600' },
  heading: { color: colors.text, fontSize: 38, fontWeight: '800' },
});
