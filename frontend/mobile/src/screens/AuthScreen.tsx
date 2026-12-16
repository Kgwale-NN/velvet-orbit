import type { AccountForm, Session } from '../types/models';
import { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StatusBar, StyleSheet, Keyboard, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import SignUpForm from '../components/SignUpForm';
import AccountFields from '../components/AccountFields';
import Wordmark from '../components/Wordmark';
import { styles } from '../components/authStyles';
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
    Keyboard.dismiss();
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

  const { width, height } = useWindowDimensions();
  const [space, setSpace] = useState(height);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  useEffect(() => {
    const show = Keyboard.addListener('keyboardDidShow', () => setKeyboardOpen(true));
    const hide = Keyboard.addListener('keyboardDidHide', () => setKeyboardOpen(false));
    return () => {
      show.remove();
      hide.remove();
    };
  }, []);

  const wide = registering && width >= 560 && space < 670;
  const compact = registering ? space < 740 : space < 350;
  const editing = registering && keyboardOpen && space < (wide ? 315 : 550);
  const limitedSpace = editing && space < 440;
  const title = registering ? 'Sign up' : 'Sign in';
  const fields = { form, busy, compact, onChange: change, onSubmit: submit };

  function back() {
    if (busy) return;
    if (registering) switchMode();
    else onClose();
  }

  return (
    <Modal animationType="slide" onRequestClose={back}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={layout.page}>
        <KeyboardAvoidingView style={layout.fill} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View
            style={[layout.center, wide && layout.wide]}
            onLayout={event => setSpace(event.nativeEvent.layout.height)}
          >
            <View style={[styles.form, compact && styles.tight, wide && layout.columns]}>
              {space >= (registering ? 740 : 420) && (
                <View style={layout.logo}><Wordmark size={23} color="#101010" /></View>
              )}
              {space >= (registering ? 600 : 370) && (
                <Text accessibilityRole="header" style={styles.heading}>
                  {registering ? 'Create an account' : 'Welcome back'}
                </Text>
              )}
              {registering ? (
                <SignUpForm {...fields} editing={editing} limitedSpace={limitedSpace} wide={wide} />
              ) : (
                <AccountFields {...fields} />
              )}
              {!!error && !editing && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
              <Pressable
                accessibilityRole="button"
                disabled={busy}
                onPress={editing ? Keyboard.dismiss : submit}
                style={({ pressed }) => [styles.submit, (pressed || busy) && styles.pressed]}
              >
                <Text style={styles.submitText}>{editing ? 'Done' : busy ? 'Please wait…' : title}</Text>
              </Pressable>
              {!editing && (
                <Pressable accessibilityRole="button" disabled={busy} onPress={switchMode} hitSlop={6}>
                  <Text style={styles.footerText}>
                    {registering ? 'Already registered? ' : "Don't have an account? "}
                    <Text style={styles.signUp}>{registering ? 'Sign in' : 'Sign up'}</Text>
                  </Text>
                </Pressable>
              )}
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel="Back" style={layout.back}
              onPress={back} disabled={busy}>
              <LoginIcon name="back" />
            </Pressable>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}

const layout = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFF' },
  fill: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 32 },
  wide: { paddingHorizontal: 48, paddingTop: 0 },
  columns: { maxWidth: 760 },
  logo: { alignItems: 'center', marginBottom: 6 },
  back: { position: 'absolute', top: 0, left: 0, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
});
