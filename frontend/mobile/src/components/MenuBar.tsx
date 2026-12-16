import { colors } from '../theme/colors';
import { getMenuTabs, type MenuTab } from '../data/menuTabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BlurView } from 'expo-blur';
import { SymbolView } from 'expo-symbols';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const icons = {
  Menu: { ios: 'fork.knife', android: 'restaurant' },
  Cart: { ios: 'bag', android: 'shopping_bag' },
  Orders: { ios: 'clock', android: 'history' },
  Profile: { ios: 'person', android: 'person' },
} as const;

type Props = {
  count: number;
  signedIn: boolean;
  busy: boolean;
  onSelect: (tab: MenuTab) => void;
};

export default function MenuBar({ count, signedIn, busy, onSelect }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <View style={[styles.shadow, { bottom: Math.max(12, bottom) }]}>
      <BlurView tint="light" intensity={80} style={styles.bar}>
        {getMenuTabs(signedIn).map(label => {
          const guestProfile = label === 'Profile' && !signedIn;
          const icon = guestProfile ? { ios: 'person.badge.plus', android: 'person_add' } as const : icons[label];
          const selected = label === 'Menu';
          return (
            <Pressable key={label} accessibilityRole="tab" accessibilityState={{ selected }}
              accessibilityLabel={label === 'Cart' ? `Cart, ${count} items` : label}
              accessibilityHint={guestProfile ? 'Opens sign in to access your profile' : undefined}
              disabled={busy} onPress={() => onSelect(label)}
              style={[styles.tab, selected && styles.active]}>
              <SymbolView name={{ ...icon, web: icon.android }} size={23} tintColor="#111" />
              <Text style={styles.label}>{label}</Text>
              {label === 'Cart' && count > 0 && <Text style={styles.badge}>{count}</Text>}
            </Pressable>
          );
        })}
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  shadow: { position: 'absolute', left: 16, right: 16, borderRadius: 36, backgroundColor: '#ffffffdc',
    shadowColor: '#111', shadowRadius: 16, shadowOpacity: 0.16, shadowOffset: { width: 0, height: 4 }, elevation: 8 },
  bar: { flexDirection: 'row', padding: 5, overflow: 'hidden', borderRadius: 36 },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 54, borderRadius: 29 },
  active: { backgroundColor: colors.pink },
  label: { fontSize: 11, fontWeight: '600', color: '#111' },
  badge: { position: 'absolute', top: 0, right: '12%', minWidth: 18, lineHeight: 18, textAlign: 'center',
    borderRadius: 9, overflow: 'hidden', color: 'white', backgroundColor: '#111', fontSize: 11 },
});
