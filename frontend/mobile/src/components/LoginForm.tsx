import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import LoginIcon from './LoginIcon';

type Props = {
  email: string;
  password: string;
  busy: boolean;
  error: string;
  onChange: (field: 'email' | 'password', value: string) => void;
  onSubmit: () => void;
  onSignUp: () => void;
};

function ProviderButton({ provider }: { provider: 'Google' | 'Apple' }) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.provider, pressed && styles.pressed]}
      onPress={() => Alert.alert(
        provider + ' sign-in is unavailable',
        'This demo supports email and password. Choose Sign up to create a test account.',
      )}
    >
      <View style={styles.icon}><LoginIcon name={provider} /></View>
      <Text style={styles.label}>Sign in with {provider}</Text>
    </Pressable>
  );
}

export default function LoginForm({
  email, password, busy, error, onChange, onSubmit, onSignUp,
}: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={styles.heading}>Welcome back</Text>
      <ProviderButton provider="Google" />
      <ProviderButton provider="Apple" />
      <View style={styles.divider} />

      <Text style={styles.label}>Email</Text>
      <TextInput
        accessibilityLabel="Email"
        style={[styles.field, styles.input]}
        keyboardAppearance="light"
        keyboardType="email-address"
        autoComplete="email"
        autoCapitalize="none"
        autoCorrect={false}
        value={email}
        editable={!busy}
        onChangeText={text => onChange('email', text)}
      />

      <View style={styles.passwordRow}>
        <Text style={styles.label}>Password</Text>
        <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => Alert.alert(
            'Password help',
            'This demo cannot send reset emails. You can sign up with another test email.',
          )}
        >
          <Text style={styles.help}>Forgot your password?</Text>
        </Pressable>
      </View>
      <View style={[styles.field, styles.passwordField]}>
        <TextInput
          accessibilityLabel="Password"
          style={[styles.input, styles.passwordInput]}
          keyboardAppearance="light"
          autoComplete="current-password"
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          value={password}
          editable={!busy}
          onChangeText={text => onChange('password', text)}
          returnKeyType="go"
          onSubmitEditing={onSubmit}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide password' : 'Show password'}
          style={styles.eye}
          onPress={() => setVisible(!visible)}
        >
          <LoginIcon name={visible ? 'eye-off' : 'eye'} />
        </Pressable>
      </View>
      {!!error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}

      <Pressable
        accessibilityRole="button"
        disabled={busy}
        onPress={onSubmit}
        style={({ pressed }) => [styles.submit, (pressed || busy) && styles.pressed]}
      >
        <Text style={styles.submitText}>{busy ? 'Signing in…' : 'Sign in'}</Text>
      </Pressable>
      <Pressable accessibilityRole="button" disabled={busy} onPress={onSignUp} style={styles.footer}>
        <Text style={styles.footerText}>
          Don't have an account? <Text style={styles.signUp}>Sign up</Text>
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 430, alignSelf: 'center' },
  heading: {
    color: '#111111', fontSize: 24, fontWeight: '700', letterSpacing: -0.8,
    textAlign: 'center', marginBottom: 21,
  },
  provider: {
    borderWidth: 1, borderColor: '#E7E7E7', borderRadius: 12, minHeight: 46,
    alignItems: 'center', justifyContent: 'center', marginTop: 8, paddingHorizontal: 44,
  },
  icon: { position: 'absolute', left: 14 },
  divider: { height: 1, backgroundColor: '#EEEEEE', marginVertical: 24 },
  label: { color: '#292929', fontSize: 14, fontWeight: '500' },
  field: { borderWidth: 1, borderColor: '#D9D9D9', borderRadius: 12, marginTop: 10 },
  input: { color: '#101010', fontSize: 16, minHeight: 44, paddingHorizontal: 16, paddingVertical: 10 },
  passwordRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    flexWrap: 'wrap', marginTop: 12, gap: 6,
  },
  passwordField: { flexDirection: 'row', alignItems: 'center' },
  passwordInput: { flex: 1, paddingRight: 0 },
  eye: { width: 46, height: 44, alignItems: 'center', justifyContent: 'center' },
  help: { color: '#696969', fontSize: 12 },
  error: { color: '#AC1D2C', marginTop: 10 },
  submit: {
    backgroundColor: '#101010', minHeight: 46, borderRadius: 12, marginTop: 15,
    alignItems: 'center', justifyContent: 'center',
  },
  submitText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  pressed: { opacity: 0.65 },
  footer: { paddingVertical: 16 },
  footerText: { textAlign: 'center', fontSize: 14, color: '#424242' },
  signUp: { textDecorationLine: 'underline', fontWeight: '500' },
});
