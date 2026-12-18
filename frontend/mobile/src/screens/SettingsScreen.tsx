import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import BackButton from '../components/BackButton';
import GlassCard from '../components/GlassCard';
import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import { ThemedBackground, themes, type Theme } from '../theme/Theme';
import type { User } from '../types/models';
import type { Preferences } from '../services/preferences';

type Props = {
  user: User;
  preferences: Preferences;
  onChange: (value: Preferences) => void;
  onClose: () => void;
  onProfile: () => void;
  onLogout: () => void;
  busy: boolean;
  children: React.ReactNode;
};

const symbols = {
  profile: { ios: 'person.fill', android: 'person' },
  bell: { ios: 'bell', android: 'notifications' },
  theme: { ios: 'paintpalette', android: 'palette' },
  logout: { ios: 'rectangle.portrait.and.arrow.right', android: 'logout' },
  arrow: { ios: 'chevron.right', android: 'chevron_right' },
} as const;

function Icon({ name }: { name: keyof typeof symbols }) {
  const symbol = symbols[name];
  return <SymbolView name={{ ...symbol, web: symbol.android }} size={22} tintColor={colors.text} />;
}

export default function SettingsScreen({
  user, preferences, onChange, onClose, onProfile, onLogout, busy, children,
}: Props) {
  function confirmLogout() {
    Alert.alert('Log out?', 'You can sign back in with your email and password.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: onLogout },
    ]);
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <ThemedBackground>
        <SafeAreaView style={styles.flex}>
          <BackButton onPress={onClose} disabled={busy} />
          <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
            <Text accessibilityRole="header" style={styles.heading}>Settings</Text>
            <GlassCard>
              <Pressable accessibilityRole="button" accessibilityHint="Edit my profile"
                disabled={busy} onPress={onProfile} style={styles.row}>
                <View style={styles.avatar}><Icon name="profile" /></View>
                <View style={styles.flex}>
                  <Text style={styles.name}>{user.name} {user.surname}</Text>
                  <Text style={styles.caption}>{busy ? 'Opening…' : 'Edit profile'}</Text>
                </View>
                <Icon name="arrow" />
              </Pressable>
            </GlassCard>
            <Text style={styles.section}>Preferences</Text>
            <GlassCard>
              <View style={styles.row}>
                <Icon name="bell" />
                <View style={styles.flex}>
                  <Text style={styles.title}>Notifications</Text>
                  <Text style={styles.caption}>Order updates while the app is open</Text>
                </View>
                <Switch accessibilityLabel="Order notifications" value={preferences.notifications}
                  trackColor={{ true: colors.pink, false: '#D4D1D2' }}
                  onValueChange={notifications => onChange({ ...preferences, notifications })} />
              </View>
              <View style={styles.line} />
              <View style={styles.row}>
                <Icon name="theme" />
                <Text style={styles.title}>Theme</Text>
              </View>
              <View style={styles.choices}>
                {(Object.keys(themes) as Theme[]).map(theme => {
                  const selected = preferences.theme === theme;
                  return (
                    <Pressable key={theme} accessibilityRole="radio" accessibilityState={{ checked: selected }}
                      style={[styles.choice, selected && styles.selected]}
                      onPress={() => onChange({ ...preferences, theme })}>
                      <View style={[styles.dot, { backgroundColor: themes[theme][0] }]} />
                      <Text style={styles.label}>{theme}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </GlassCard>
            <Pressable accessibilityRole="button" disabled={busy} onPress={confirmLogout}
              style={({ pressed }) => [styles.row, styles.logout, pressed && styles.pressed]}>
              <Icon name="logout" />
              <Text style={styles.title}>Log out</Text>
            </Pressable>
          </ScrollView>
          {children}
        </SafeAreaView>
      </ThemedBackground>
    </Modal>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  page: { padding: 20, gap: 16, maxWidth: 560, width: '100%', alignSelf: 'center' },
  heading: { fontSize: 36, fontFamily: displayFont, color: colors.text },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: colors.pink,
    alignItems: 'center', justifyContent: 'center' },
  name: { fontFamily: displayFont, fontSize: 21, color: colors.text },
  caption: { marginTop: 4, fontSize: 13, lineHeight: 18, color: '#62575B' },
  section: { fontFamily: displayFont, fontSize: 22, marginTop: 6, color: colors.text },
  title: { fontSize: 16, fontWeight: '600', color: colors.text },
  line: { height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  choices: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  choice: { flexGrow: 1, minHeight: 46, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1,
    borderColor: colors.border, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7 },
  selected: { borderColor: colors.text, backgroundColor: colors.white },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  label: { fontSize: 14, fontWeight: '600', color: colors.text },
  logout: { marginTop: 12, minHeight: 48, borderRadius: 12, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.border, justifyContent: 'center' },
  pressed: { backgroundColor: colors.pink },
});
