import type { AccountForm, Session } from '../types/models';
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StatusBar, StyleSheet, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SignUpForm from '../components/SignUpForm';
import LoginForm from '../components/LoginForm';
import LoginIcon from '../components/LoginIcon';
import { register, signIn } from '../services/auth';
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
    Keyboard.dismiss();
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

  return (
    <Modal animationType="slide" onRequestClose={() => { if (!busy) onClose(); }}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.login}>
        <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          {registering ? (
            <SignUpForm
              form={form}
              busy={busy}
              error={error}
              onChange={change}
              onSubmit={submit}
              onSignIn={switchMode}
              clearError={() => setError('')}
            />
          ) : (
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
          )}
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  login: { flex: 1, backgroundColor: '#FFFFFF' },
  centered: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 56, paddingBottom: 16 },
  back: { position: 'absolute', top: 4, left: 4, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  screen: { flex: 1 },
});
