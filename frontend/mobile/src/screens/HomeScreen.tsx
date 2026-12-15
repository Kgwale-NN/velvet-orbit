import Wordmark from '../components/Wordmark';
import type { Dish, MenuItem, Restaurant, Meal, CartEntry, User, Session, PendingOrder } from '../types/models';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import CategoryFilter from '../components/CategoryFilter';
import FoodCard from '../components/FoodCard';
import { menu as starterMenu, addPhotos } from '../data/menu';
import { request } from '../services/api';
import { colors } from '../theme/colors';
import { addMeal } from '../utils/cart';
import { getProfile, signOut } from '../services/auth';
import AuthScreen from './AuthScreen';
import CartScreen from './CartScreen';
import ItemScreen from './ItemScreen';
import OrderHistoryScreen from './OrderHistoryScreen';
import ProfileScreen from './ProfileScreen';
import WelcomeScreen from './WelcomeScreen';
import LandingScreen from './LandingScreen';

export default function HomeScreen() {
  const [showLanding, setShowLanding] = useState(true);
  const [category, setCategory] = useState('All');
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [showGuide, setShowGuide] = useState(false);
  const [cart, setCart] = useState<CartEntry[]>([]);
  const pendingOrder = useRef<PendingOrder | null>(null);
  const [showCart, setShowCart] = useState(false);
  const [session, setSession] = useState<Session | null>(null);
  const [showAuth, setShowAuth] = useState(false);
  const [profileToken, setProfileToken] = useState<string | null>(null);
  const [loadingProfile, setLoadingProfile] = useState(false);
  const token = session?.token;
  const [menu, setMenu] = useState(starterMenu);
  const [restaurant, setRestaurant] = useState<Restaurant>({ name: 'Velvet Orbit' });
  const [refreshing, setRefreshing] = useState(false);
  const [offline, setOffline] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const categories = ['All', ...new Set(menu.map(item => item.category))];

  async function refreshMenu() {
    setRefreshing(true);
    const result = await request<{ items: Dish[]; restaurant: Restaurant }>('/menu');
    setRefreshing(false);
    setOffline(!('items' in result));
    if (!('items' in result)) return;
    setRestaurant(result.restaurant);
    setMenu(addPhotos(result.items));
    setCategory(current => result.items.some(item => item.category === current) ? current : 'All');
  }

  useEffect(() => {
    refreshMenu();
  }, []);

  useEffect(() => {
    if (!token) return;
    const timer = setTimeout(endSession, 60 * 60 * 1000);
    return () => clearTimeout(timer);
  }, [token]);

  function endSession() {
    setShowOrders(false);
    setProfileToken(null);
    setSession(null);
  }

  function sessionExpired() {
    endSession();
    Alert.alert('Session ended', 'Please sign in again.');
  }

  async function openProfile() {
    if (!token) return;
    setLoadingProfile(true);
    const result = await getProfile(token);
    setLoadingProfile(false);
    if (result.expired) return sessionExpired();
    if (!('user' in result)) return Alert.alert('Cannot open profile', result.error);
    setSession(current => current && current.token === token ? { ...current, user: result.user } : current);
    setProfileToken(token);
  }

  function profileSaved(user: User) {
    setSession(current => current && current.token === token ? { ...current, user } : current);
    setProfileToken(null);
    Alert.alert('Profile saved', 'Your details have been updated.');
  }

  function handleAccount() {
    if (!session) {
      setShowAuth(true);
      return;
    }
    endSession();
    signOut(session.token).then(result => {
      if (result.error) Alert.alert('Signed out on this device', result.error);
    });
  }

  function addToCart(meal: Meal) {
    setCart(current => addMeal(current, meal));
    setSelectedItem(null);
  }

  if (showLanding) {
    return (
      <LandingScreen
        onBrowse={() => setShowLanding(false)}
        onLogin={result => {
          setSession(result);
          setShowLanding(false);
        }}
      />
    );
  }

  const itemCount = cart.reduce((count, meal) => count + meal.quantity, 0);

  const visibleItems = category === 'All'
    ? menu
    : menu.filter(item => item.category === category);

  return (
    <LinearGradient colors={colors.background} style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView style={styles.screen}>
        <FlatList
          refreshing={refreshing}
          onRefresh={refreshMenu}
          ListEmptyComponent={<Text style={styles.welcome}>No meals available right now.</Text>}
          contentContainerStyle={styles.menu}
          data={visibleItems}
          keyExtractor={item => item.id}
          ListHeaderComponent={
            <View>
              <View style={styles.row}>
                {restaurant.name === 'Velvet Orbit' ? (
                  <Wordmark size={25} />
                ) : (
                  <Text style={styles.brand}>{restaurant.name}</Text>
                )}
                <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={() => setShowGuide(true)}>
                  <Text style={styles.guide}>How to order</Text>
                </Pressable>
              </View>
              {Boolean(restaurant.address) && (
                <Text style={styles.info}>{restaurant.address}{'\n'}{restaurant.hours} · {restaurant.phone}</Text>
              )}
              {offline && <Text style={styles.info}>Offline menu · Pull down to retry</Text>}
              <View style={styles.row}>
                <Text style={styles.heading}>Our menu</Text>
                <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={handleAccount}>
                  <Text style={styles.guide}>{session ? 'Sign out' : 'Sign in'}</Text>
                </Pressable>
              </View>
              {session && (
                <View style={styles.profileRow}>
                  <Text style={styles.welcome}>Hello, {session.user.name}</Text>
                  <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={() => setShowOrders(true)}>
                    <Text style={styles.guide}>My orders</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={openProfile}>
                    <Text style={styles.guide}>{loadingProfile ? 'Loading…' : 'My profile'}</Text>
                  </Pressable>
                </View>
              )}
              <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
            </View>
          }
          renderItem={({ item }) => (
            <FoodCard item={item} onView={loadingProfile ? undefined : setSelectedItem} />
          )}
        />
        {selectedItem && (
          <ItemScreen item={selectedItem} onClose={() => setSelectedItem(null)} onSave={addToCart} />
        )}
        {showGuide && <WelcomeScreen onClose={() => setShowGuide(false)} />}
        <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={() => setShowCart(true)}>
          <Text accessibilityLiveRegion="polite" style={styles.cart}>
            View cart · {itemCount} {itemCount === 1 ? 'item' : 'items'}
          </Text>
        </Pressable>
        {showCart && (
          <CartScreen cart={cart} setCart={setCart} onClose={() => setShowCart(false)}
            session={session} onSignIn={setSession} onExpired={sessionExpired}
            pendingOrder={pendingOrder} />
        )}
        {showAuth && (
          <AuthScreen onClose={() => setShowAuth(false)} onSuccess={result => {
            setSession(result);
            setShowAuth(false);
          }} />
        )}
        {session && showOrders && (
          <OrderHistoryScreen token={session.token} onClose={() => setShowOrders(false)} onExpired={sessionExpired} />
        )}
        {session && profileToken === token && (
          <ProfileScreen session={session} onClose={() => setProfileToken(null)}
            onSaved={profileSaved} onExpired={sessionExpired} />
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  info: { color: colors.text, lineHeight: 21 },
  profileRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    backgroundColor: colors.glass,
    borderRadius: 20,
    paddingHorizontal: 16,
    gap: 12,
  },
  welcome: { flex: 1, minWidth: 95, fontSize: 17, color: colors.text },
  cart: {
    backgroundColor: colors.glass,
    color: colors.accent,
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
  brand: { flexShrink: 1, color: colors.accent, fontWeight: '800', letterSpacing: 3 },
  guide: { color: colors.accent, paddingVertical: 14, fontWeight: '600' },
  heading: { color: colors.text, fontSize: 38, fontWeight: '800' },
});
