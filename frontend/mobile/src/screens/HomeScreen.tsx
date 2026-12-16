import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import FeaturedMenu from '../components/FeaturedMenu';
import MenuBar, { type MenuTab } from '../components/MenuBar';
import type { Dish, MenuItem, Restaurant, Meal, CartEntry, User, Session, PendingOrder } from '../types/models';
import { useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StatusBar, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import CategoryFilter from '../components/CategoryFilter';
import FoodCard from '../components/FoodCard';
import { menu as starterMenu, addPhotos } from '../data/menu';
import { request } from '../services/api';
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

  const list = useRef<FlatList<MenuItem>>(null);
  const [bannerHeight, setBannerHeight] = useState(0);
  const [activeTab, setActiveTab] = useState<MenuTab>('Home');
  const insets = useSafeAreaInsets();

  function selectTab(tab: MenuTab) {
    if (tab === 'Home' || tab === 'Menu') {
      const offset = tab === 'Home' ? 0 : Math.max(0, bannerHeight - insets.top);
      list.current?.scrollToOffset({ offset, animated: true });
    } else if (tab === 'Cart') {
      setShowCart(true);
    } else if (!session) {
      setShowAuth(true);
    } else if (tab === 'Orders') {
      setShowOrders(true);
    } else {
      openProfile();
    }
  }

  function viewDish(item: MenuItem) {
    if (!loadingProfile) setSelectedItem(item);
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
    <SafeAreaView style={styles.screen} edges={['left', 'right']}>
      <StatusBar barStyle="dark-content" />
      <FlatList
        ref={list}
        refreshing={refreshing}
        onRefresh={refreshMenu}
        progressViewOffset={insets.top}
        onScroll={event => {
          const offset = event.nativeEvent.contentOffset.y;
          setActiveTab(offset > 0 && offset >= bannerHeight - insets.top - 10 ? 'Menu' : 'Home');
        }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 108 }}
        data={visibleItems}
        keyExtractor={item => item.id}
        ListHeaderComponent={
          <View>
            <View onLayout={event => setBannerHeight(event.nativeEvent.layout.height)}>
              <FeaturedMenu items={menu} onView={viewDish} />
            </View>
            <View style={[styles.section, !bannerHeight && { paddingTop: insets.top + 24 }]}>
              <Text style={styles.tag}>{restaurant.name}</Text>
              <Text accessibilityRole="header" style={styles.heading}>Our Menu</Text>
              {session && <Text style={styles.info}>Hello, {session.user.name}</Text>}
              {offline && <Text style={styles.info}>Offline menu · Pull down to retry</Text>}
              <CategoryFilter categories={categories} selected={category} onSelect={setCategory} />
            </View>
          </View>
        }
        ListEmptyComponent={<Text style={styles.section}>No meals available right now.</Text>}
        renderItem={({ item }) => <FoodCard item={item} onView={viewDish} />}
        ListFooterComponent={
          <View style={styles.section}>
            <Text style={styles.brand}>{restaurant.name}</Text>
            {!!restaurant.address && <Text style={styles.info}>{restaurant.address}</Text>}
            <Text style={styles.info}>{[restaurant.hours, restaurant.phone].filter(Boolean).join(' · ')}</Text>
            <View style={styles.links}>
              <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={() => setShowGuide(true)}>
                <Text style={styles.link}>How to order</Text>
              </Pressable>
              <Pressable accessibilityRole="button" disabled={loadingProfile} onPress={handleAccount}>
                <Text style={styles.link}>{session ? 'Sign out' : 'Sign in'}</Text>
              </Pressable>
            </View>
          </View>
        }
      />
      <MenuBar active={activeTab} count={itemCount} signedIn={!!session} busy={loadingProfile} onSelect={selectTab} />
      {selectedItem && (
        <ItemScreen item={selectedItem} onClose={() => setSelectedItem(null)} onSave={addToCart} />
      )}
      {showGuide && <WelcomeScreen onClose={() => setShowGuide(false)} />}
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
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FFF' },
  section: { paddingHorizontal: 18, paddingTop: 28 },
  tag: { backgroundColor: colors.pink, color: '#111', fontSize: 13, fontWeight: '500',
    paddingVertical: 5, paddingHorizontal: 12, borderRadius: 6, alignSelf: 'flex-start' },
  heading: { fontSize: 38, letterSpacing: -1.5, fontFamily: displayFont, color: '#090909', marginTop: 5 },
  info: { fontSize: 15, color: '#505050', lineHeight: 22, marginTop: 4 },
  brand: { fontSize: 22, fontFamily: displayFont, color: '#111' },
  links: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { paddingVertical: 16, color: '#111', textDecorationLine: 'underline', fontWeight: '600' },
});
