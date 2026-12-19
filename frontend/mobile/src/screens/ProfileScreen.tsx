import BackButton from '../components/BackButton';
import { displayFont } from '../theme/fonts';
import type { Profile, User, Session } from '../types/models';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { ThemedBackground } from '../theme/Theme';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import GlassCard from '../components/GlassCard';
import { AddressField, CardField, ContactFields } from '../components/ProfileFields';
import { saveProfile } from '../services/auth';
import { colors } from '../theme/colors';
import { validateProfile } from '../utils/validateAccount';

export type ProfileSection = 'My profile' | 'Delivery address' | 'Payment methods';

type Props = {
  section: ProfileSection;
  session: Session;
  onClose: () => void;
  onSaved: (user: User) => void;
  onExpired: () => void;
};

export default function ProfileScreen({ session, section, onClose, onSaved, onExpired }: Props) {
  // Keep edits separate until the server confirms the save.
  const [form, setForm] = useState(session.user);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function change(field: keyof Profile, value: string) {
    setForm(current => ({ ...current, [field]: value }));
    setError('');
  }

  async function save() {
    const problem = validateProfile(form);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    const result = await saveProfile(session.token, form);
    setBusy(false);
    if (result.expired) return onExpired();
    if (!('user' in result)) {
      setError(result.error || 'Could not save your changes. Try again.');
      return;
    }
    onSaved(result.user);
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <ThemedBackground>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <BackButton label="Cancel changes and return to settings" onPress={onClose} disabled={busy} />
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Text style={styles.heading}>{section}</Text>
              <View style={styles.identity}>
                <Text style={styles.initials}>{session.user.name[0]}{session.user.surname[0]}</Text>
                <View style={styles.details}>
                  <Text style={styles.name}>{session.user.name} {session.user.surname}</Text>
                  <Text style={styles.note}>{session.user.email}</Text>
                </View>
              </View>
              <GlassCard>
                <View style={styles.fields} pointerEvents={busy ? 'none' : 'auto'}>
                  {section === 'My profile' && (
                    <>
                      <Text style={styles.section}>Contact details</Text>
                      <FormField label="Email" value={form.email} keyboardType="email-address"
                        autoCapitalize="none" autoCorrect={false} onChangeText={text => change('email', text)} />
                      <Text style={styles.note}>Use this email the next time you sign in.</Text>
                      <ContactFields form={form} onChange={change} />
                    </>
                  )}
                  {section === 'Delivery address' && (
                    <>
                      <AddressField form={form} onChange={change} />
                      <Text style={styles.note}>You can change this for a single order at checkout.</Text>
                    </>
                  )}
                  {section === 'Payment methods' && (
                    <>
                      <CardField form={form} onChange={change} />
                      <Text style={styles.note}>You can also choose PayPal Sandbox at checkout. No real money is charged.</Text>
                    </>
                  )}
                </View>
                {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                <AppButton title={busy ? 'Saving…' : 'Save changes'} disabled={busy} onPress={save} />
              </GlassCard>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </ThemedBackground>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 20, width: '100%', maxWidth: 560, alignSelf: 'center' },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  initials: { backgroundColor: colors.white, color: colors.text, width: 58, lineHeight: 58, borderRadius: 29, overflow: 'hidden', textAlign: 'center', textTransform: 'uppercase', fontSize: 20, fontFamily: displayFont },
  details: { flex: 1 },
  name: { fontSize: 22, fontFamily: displayFont, color: colors.text },
  section: { fontFamily: displayFont, fontSize: 21, color: colors.text },
  fields: { gap: 14 },
  heading: { color: colors.text, fontSize: 34, fontFamily: displayFont },
  note: { color: colors.text, fontSize: 13, lineHeight: 18 },
  error: { color: colors.danger, fontWeight: '600' },
});
