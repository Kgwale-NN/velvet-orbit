import { useState } from 'react';
import { Pressable, Text, TextInput, View } from 'react-native';
import type { AccountForm } from '../types/models';
import { styles } from './authStyles';
import LoginIcon from './LoginIcon';

type Props = {
  form: AccountForm;
  busy: boolean;
  registering?: boolean;
  onFocus?: () => void;
  compact: boolean;
  onChange: (field: keyof AccountForm, value: string) => void;
  onSubmit: () => void;
};

export default function AccountFields({ form, busy, registering, compact, onFocus, onChange, onSubmit }: Props) {
  const [visible, setVisible] = useState(false);

  return (
    <>
      <View>
        <Text style={styles.label}>Email</Text>
        <TextInput
          accessibilityLabel="Email"
          style={[styles.field, styles.input, compact && styles.short]}
          onFocus={onFocus}
          keyboardAppearance="light"
          keyboardType="email-address"
          autoComplete="email"
          autoCapitalize="none"
          autoCorrect={false}
          value={form.email}
          editable={!busy}
          onChangeText={text => onChange('email', text)}
        />
      </View>
      <View>
        <Text style={styles.label}>{registering ? 'Password (8+ characters)' : 'Password'}</Text>
        <View style={[styles.field, styles.row]}>
          <TextInput
            accessibilityLabel="Password"
            style={[styles.input, styles.column, compact && styles.short]}
            onFocus={onFocus}
            keyboardAppearance="light"
            autoComplete={registering ? 'new-password' : 'current-password'}
            secureTextEntry={!visible}
            autoCapitalize="none"
            autoCorrect={false}
            value={form.password}
            editable={!busy}
            onChangeText={text => onChange('password', text)}
            returnKeyType={registering ? 'done' : 'go'}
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
      </View>
    </>
  );
}

export type { Props as FieldProps };
