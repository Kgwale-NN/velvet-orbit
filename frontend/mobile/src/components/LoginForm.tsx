import { Pressable, Text, View } from 'react-native';
import { AccountFields, ProviderButton } from './AccountFields';
import { styles } from './authStyles';

type Props = {
  email: string;
  password: string;
  busy: boolean;
  error: string;
  onChange: (field: 'email' | 'password', value: string) => void;
  onSubmit: () => void;
  onSignUp: () => void;
};

export default function LoginForm({
  email, password, busy, error, onChange, onSubmit, onSignUp,
}: Props) {
  return (
    <View style={styles.form}>
      <Text accessibilityRole="header" style={styles.heading}>Welcome back</Text>
      <ProviderButton provider="Google" />
      <ProviderButton provider="Apple" />
      <View style={styles.divider} />

      <AccountFields email={email} password={password} busy={busy} onChange={onChange} onSubmit={onSubmit} />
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
