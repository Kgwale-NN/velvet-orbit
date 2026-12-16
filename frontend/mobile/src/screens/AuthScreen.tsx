import type { AccountForm, Session } from '../types/models';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import GlassCard from '../components/GlassCard';
import LoginForm from '../components/LoginForm';
import LoginIcon from '../components/LoginIcon';
import ProfileFields from '../components/ProfileFields';
import { register, signIn } from '../services/auth';
import { colors } from '../theme/colors';
import { validateAccount } from '../utils/validateAccount';

const emptyForm = {
  name: '', surname: '', phone: '', address: '', email: '', password: '', cardId: '',
};

type Props = {
  onClose: () => void;
  onSuccess: (session: Session) => void;
};

export default function AuthScreen({ onClose, onSuccess }: Props) {
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function change(field: keyof AccountForm, value: string) {
    setForm(current => ({ ...current, [field]: value }));
    setError('');
  }

  function switchMode() {
    setRegistering(!registering);
    setForm({ ...emptyForm, email: form.email });
    setError('');
  }

  async function submit() {
    if (busy) return;
    const problem = validateAccount(form, registering);
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    const result = registering
      ? await register(form)
      : await signIn(form.email, form.password);
    setBusy(false);
    if (!('user' in result) || !result.user || !result.token) {
      setError(result.error || 'Sign-in failed. Please try again.');
      return;
    }
    onSuccess(result);
  }

  if (!registering) {
    return (
      <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
        <StatusBar barStyle="dark-content" />
        <SafeAreaView style={styles.login}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.centered} keyboardShouldPersistTaps="handled">
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Back"
                style={styles.back}
                onPress={onClose}
                disabled={busy}
              >
                <LoginIcon name="back" />
              </Pressable>
              <LoginForm
                email={form.email}
                password={form.password}
                busy={busy}
                error={error}
                onChange={change}
                onSubmit={submit}
                onSignUp={switchMode}
              />
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </Modal>
    );
  }

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Pressable accessibilityRole="button" disabled={busy} onPress={onClose}>
                <Text style={styles.link}>‹  Back</Text>
              </Pressable>
              <Text style={styles.heading}>Create account</Text>
              <GlassCard>
                <Text style={styles.note}>Demo only. Use made-up details and a test password.</Text>
                <FormField label="Email" value={form.email} keyboardType="email-address"
                  autoCapitalize="none" onChangeText={text => change('email', text)} />
                <FormField label="Password (8+ characters)"
                  value={form.password} secureTextEntry autoCapitalize="none"
                  onChangeText={text => change('password', text)} />
                <ProfileFields form={form} onChange={change} />
                {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                <AppButton title={busy ? 'Please wait…' : 'Create account'} disabled={busy} onPress={submit} />
                <Pressable accessibilityRole="button" disabled={busy} onPress={switchMode}>
                  <Text style={styles.link}>Already registered? Sign in</Text>
                </Pressable>
              </GlassCard>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  login: { flex: 1, backgroundColor: '#FFFFFF' },
  centered: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16 },
  back: { position: 'absolute', top: 4, left: 4, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  heading: { color: colors.text, fontSize: 34, fontWeight: '800' },
  note: { color: colors.text, lineHeight: 21, fontSize: 15 },
  link: { color: colors.accent, fontWeight: '700', paddingVertical: 14, fontSize: 16 },
  error: { color: colors.danger, fontWeight: '600' },
});
