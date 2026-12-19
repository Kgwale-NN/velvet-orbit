import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import { expo } from '../../app.json';
import BackButton from '../components/BackButton';
import SettingsRow from '../components/SettingsRow';
import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import { themes, type Theme } from '../theme/Theme';
import type { User } from '../types/models';
import type { Preferences } from '../services/preferences';
import type { ProfileSection } from './ProfileScreen';
import WelcomeScreen from './WelcomeScreen';

type Props = {
  user: User;
  preferences: Preferences;
  onChange: (value: Preferences) => void;
  onClose: () => void;
  onProfile: (section: ProfileSection) => void;
  onLogout: () => void;
  busy: boolean;
  children: React.ReactNode;
};

export default function SettingsScreen({
  user, preferences, onChange, onClose, onProfile, onLogout, busy, children,
}: Props) {
  const [panel, setPanel] = useState<'notifications' | 'theme' | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  function confirmLogout() {
    Alert.alert('Sign out?', 'You can sign back in with your email and password.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: onLogout },
    ]);
  }

  function explainPrivacy() {
    Alert.alert('Data & privacy',
      'Velvet Orbit stores your contact details, delivery address, test card choice and order history. Restaurant staff can see the contact and delivery details on your orders. Theme and notification preferences stay on this device. Use fictional details for this demo.');
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <SafeAreaView style={styles.screen}>
        <View style={styles.header}>
          <BackButton onPress={onClose} disabled={busy} />
          <Text accessibilityRole="header" style={styles.heading}>Settings</Text>
        </View>
        <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
          <View style={styles.card} pointerEvents={busy ? 'none' : 'auto'}>
            <SettingsRow icon="person" title="My profile" value={busy ? 'Opening…' : user.name}
              onPress={() => onProfile('My profile')} />
            <View style={styles.line} />
            <SettingsRow icon="address" title="Delivery address" onPress={() => onProfile('Delivery address')} />
            <View style={styles.line} />
            <SettingsRow icon="card" title="Payment methods" onPress={() => onProfile('Payment methods')} />
            <View style={styles.line} />
            <SettingsRow icon="notifications" title="Notifications" value={preferences.notifications ? 'On' : 'Off'}
              expanded={panel === 'notifications'}
              onPress={() => setPanel(panel === 'notifications' ? null : 'notifications')} />
            {panel === 'notifications' && (
              <View style={styles.options}>
                <Text style={styles.note}>Order updates while the app is open</Text>
                <Switch accessibilityLabel="Order notifications" value={preferences.notifications}
                  trackColor={{ true: colors.pink, false: '#D4D1D2' }}
                  onValueChange={notifications => onChange({ ...preferences, notifications })} />
              </View>
            )}
            <View style={styles.line} />
            <SettingsRow icon="theme" title="Theme" value={preferences.theme} expanded={panel === 'theme'}
              onPress={() => setPanel(panel === 'theme' ? null : 'theme')} />
            {panel === 'theme' && (
              <View style={styles.options}>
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
            )}
            <View style={styles.line} />
            <SettingsRow icon="help" title="How to order" onPress={() => setShowHelp(true)} />
          </View>
          <Pressable accessibilityRole="button" disabled={busy} onPress={confirmLogout}
            style={({ pressed }) => [styles.logout, pressed && styles.selected]}>
            <SymbolView name={{ ios: 'rectangle.portrait.and.arrow.right', android: 'logout', web: 'logout' }}
              size={19} tintColor={colors.text} />
            <Text style={styles.label}>Sign out</Text>
          </Pressable>
          <Text style={styles.version}>{expo.name} · Version {expo.version}</Text>
          <Pressable accessibilityRole="button" style={styles.privacy} onPress={explainPrivacy}>
            <Text style={styles.link}>Data &amp; privacy</Text>
          </Pressable>
        </ScrollView>
        {showHelp && <WelcomeScreen onClose={() => setShowHelp(false)} backLabel="Back to settings" />}
        {children}
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#FAF9FA' },
  header: { flexDirection: 'row', alignItems: 'center', minHeight: 60 },
  heading: { flex: 1, marginRight: 52, textAlign: 'center', fontSize: 21, fontFamily: displayFont, color: colors.text },
  page: { width: '100%', maxWidth: 560, alignSelf: 'center', padding: 16 },
  card: { borderRadius: 22, borderWidth: 1, borderColor: '#EEECEE', backgroundColor: colors.white,
    shadowColor: colors.text, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.045, shadowRadius: 12,
    elevation: 2, paddingVertical: 5 },
  line: { height: StyleSheet.hairlineWidth, marginHorizontal: 18, backgroundColor: '#DEDADD' },
  options: { flexDirection: 'row', gap: 12, marginHorizontal: 16, paddingBottom: 16, alignItems: 'center' },
  note: { flex: 1, color: '#615D60', fontSize: 14, lineHeight: 20 },
  choice: { flex: 1, minHeight: 46, borderRadius: 12, borderWidth: 1, borderColor: colors.border,
    flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 8 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: colors.border },
  selected: { backgroundColor: '#FCEEF2', borderColor: colors.pink },
  label: { fontSize: 15, fontWeight: '600', color: colors.text },
  logout: { flexDirection: 'row', gap: 8, alignItems: 'center', alignSelf: 'center', minHeight: 48,
    marginTop: 26, paddingHorizontal: 18, borderRadius: 12 },
  version: { marginTop: 30, color: '#686467', fontSize: 13, textAlign: 'center' },
  privacy: { alignSelf: 'center', padding: 14 },
  link: { fontSize: 13, textDecorationLine: 'underline', color: '#585458' },
});
