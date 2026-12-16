import { useState } from 'react';
import { Alert, Pressable, Text, TextInput, View } from 'react-native';
import LoginIcon from './LoginIcon';

import { styles } from './authStyles';

export function ProviderButton({ provider, signUp = false }: { provider: 'Google' | 'Apple'; signUp?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      style={({ pressed }) => [styles.provider, pressed && styles.pressed]}
      onPress={() => Alert.alert(
        provider + ' sign-in is unavailable',
        'This demo supports email and password. Use the email form to continue.',
      )}
    >
      <View style={styles.icon}><LoginIcon name={provider} /></View>
      <Text style={styles.label}>{signUp ? 'Sign up' : 'Sign in'} with {provider}</Text>
    </Pressable>
  );
}

type Props = {
  email: string;
  password: string;
  busy: boolean;
  signUp?: boolean;
  onChange: (field: 'email' | 'password', value: string) => void;
  onSubmit: () => void;
};

export function AccountFields({ email, password, busy, signUp, onChange, onSubmit }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <>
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
        <Text style={styles.label}>{signUp ? 'Password (8+ characters)' : 'Password'}</Text>
        {!signUp && <Pressable
          accessibilityRole="button"
          hitSlop={8}
          onPress={() => Alert.alert(
            'Password help',
            'This demo cannot send reset emails. You can sign up with another test email.',
          )}
        >
          <Text style={styles.help}>Forgot your password?</Text>
        </Pressable>}
      </View>
      <View style={[styles.field, styles.passwordField]}>
        <TextInput
          accessibilityLabel="Password"
          style={[styles.input, styles.passwordInput]}
          keyboardAppearance="light"
          autoComplete={signUp ? 'new-password' : 'current-password'}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          value={password}
          editable={!busy}
          onChangeText={text => onChange('password', text)}
          returnKeyType={signUp ? 'done' : 'go'}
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
    </>
  );
}
