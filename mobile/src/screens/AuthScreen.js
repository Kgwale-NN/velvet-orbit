import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FormField from '../components/FormField';
import GlassCard from '../components/GlassCard';
import OptionGroup from '../components/OptionGroup';
import { testCards } from '../data/testCards';
import { register, signIn } from '../services/auth';
import { colors } from '../theme/colors';
import { validateAccount } from '../utils/validateAccount';

const emptyForm = {
  name: '', surname: '', phone: '', address: '', email: '', password: '', cardId: '',
};

export default function AuthScreen({ onClose, onSuccess }) {
  const [registering, setRegistering] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function change(field, value) {
    setForm(current => ({ ...current, [field]: value }));
    setError('');
  }

  function switchMode() {
    setRegistering(!registering);
    setForm({ ...emptyForm, email: form.email });
    setError('');
  }

  async function submit() {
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
    if (result.error || !result.user || !result.token) {
      setError(result.error || 'Sign-in failed. Please try again.');
      return;
    }
    onSuccess(result);
  }

  const title = registering ? 'Create account' : 'Sign in';
  return (
    <Modal animationType="slide" onRequestClose={() => !busy && onClose()}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
              <Pressable accessibilityRole="button" disabled={busy} onPress={onClose}>
                <Text style={styles.link}>‹  Back</Text>
              </Pressable>
              <Text style={styles.heading}>{title}</Text>
              <GlassCard>
                <Text style={styles.note}>Demo only. Use made-up details and a test password.</Text>
                <FormField label="Email" value={form.email} keyboardType="email-address"
                  autoCapitalize="none" onChangeText={text => change('email', text)} />
                <FormField label={registering ? 'Password (8+ characters)' : 'Password'}
                  value={form.password} secureTextEntry autoCapitalize="none"
                  onChangeText={text => change('password', text)} />
                {registering && (
                  <>
                    <FormField label="Name" value={form.name} onChangeText={text => change('name', text)} />
                    <FormField label="Surname" value={form.surname} onChangeText={text => change('surname', text)} />
                    <FormField label="Contact number" value={form.phone} keyboardType="phone-pad"
                      onChangeText={text => change('phone', text)} />
                    <FormField label="Delivery address" value={form.address} multiline
                      onChangeText={text => change('address', text)} />
                    <OptionGroup title="Choose a test card" options={testCards}
                      selected={testCards.find(card => card.id === form.cardId)}
                      onChange={card => change('cardId', card.id)} />
                  </>
                )}
                {error !== '' && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
                <AppButton title={busy ? 'Please wait…' : title} disabled={busy} onPress={submit} />
                <Pressable accessibilityRole="button" disabled={busy} onPress={switchMode}>
                  <Text style={styles.link}>
                    {registering ? 'Already registered? Sign in' : 'New here? Create account'}
                  </Text>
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
  screen: { flex: 1 },
  content: { padding: 20, gap: 16 },
  heading: { color: colors.text, fontSize: 34, fontWeight: '800' },
  note: { color: colors.text, lineHeight: 21, fontSize: 15 },
  link: { color: colors.plum, fontWeight: '700', paddingVertical: 14, fontSize: 16 },
  error: { color: colors.danger, fontWeight: '600' },
});
