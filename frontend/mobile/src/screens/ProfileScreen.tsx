import { displayFont } from '../theme/fonts';
import type { Profile, User, Session } from '../types/models';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import GlassCard from '../components/GlassCard';
import ProfileFields from '../components/ProfileFields';
import { saveProfile } from '../services/auth';
import { colors } from '../theme/colors';
import { validateProfile } from '../utils/validateAccount';

type Props = {
  session: Session;
  onClose: () => void;
  onSaved: (user: User) => void;
  onExpired: () => void;
};

export default function ProfileScreen({ session, onClose, onSaved, onExpired }: Props) {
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
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Pressable accessibilityRole="button" onPress={onClose} disabled={busy}>
                <Text style={styles.link}>‹  Cancel</Text>
              </Pressable>
              <Text style={styles.heading}>My profile</Text>
              <GlassCard>
                <Text style={styles.note}>Use made-up details for this demo.</Text>
                <View style={styles.fields} pointerEvents={busy ? 'none' : 'auto'}>
                  <FormField label="Email" value={form.email} keyboardType="email-address"
                    autoCapitalize="none" onChangeText={text => change('email', text)} />
                  <Text style={styles.note}>Use this email the next time you sign in.</Text>
                  <ProfileFields form={form} onChange={change} />
                </View>
                {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                <AppButton title={busy ? 'Saving…' : 'Save changes'} disabled={busy} onPress={save} />
              </GlassCard>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  fields: { gap: 14 },
  heading: { color: colors.text, fontSize: 34, fontFamily: displayFont },
  note: { color: colors.text, fontSize: 15, lineHeight: 20 },
  link: { color: colors.text, fontWeight: '700', paddingVertical: 14, fontSize: 16 },
  error: { color: colors.danger, fontWeight: '600' },
});
