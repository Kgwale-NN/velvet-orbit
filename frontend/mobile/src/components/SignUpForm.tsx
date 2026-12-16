import { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import type { AccountForm } from '../types/models';
import { testCards } from '../data/testCards';
import { validateCredentials } from '../utils/validateAccount';
import { AccountFields, ProviderButton } from './AccountFields';
import { styles } from './authStyles';
import Wordmark from './Wordmark';
import LoginIcon from './LoginIcon';

type Props = {
  form: AccountForm;
  error: string;
  busy: boolean;
  onChange: (field: keyof AccountForm, value: string) => void;
  onSubmit: () => void;
  onSignIn: () => void;
  clearError: () => void;
};

const labels = {
  name: 'Name',
  surname: 'Surname',
  phone: 'Contact number',
  address: 'Delivery address',
};

export default function SignUpForm({
  form, error, busy, onChange, onSubmit, onSignIn, clearError,
}: Props) {
  const [details, setDetails] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [problem, setProblem] = useState('');
  const [height, setHeight] = useState(800);
  const [focused, setFocused] = useState<keyof typeof labels | null>(null);
  const { width } = useWindowDimensions();
  const wide = width >= 540 && height < 510;
  const compact = height < 590;
  const showCards = height >= 470 || (wide && height >= 300);
  const showConsent = height >= 370 || (wide && height >= 300);
  // When the keyboard leaves little room, show Done to restore the full form.
  const typing = details ? !showCards : !showConsent;
  const editing = typing && height < 350 && focused !== null;

  function back() {
    Keyboard.dismiss();
    if (!details) return onSignIn();
    clearError();
    setDetails(false);
  }

  function next() {
    Keyboard.dismiss();
    const message = validateCredentials(form, true);
    setProblem(message);
    if (!message && confirmed) setDetails(true);
  }

  function field(key: keyof typeof labels) {
    return (
      <View style={[local.field, (key === 'name' || key === 'surname') && local.column, editing && focused !== key && local.hidden]}>
        <Text style={styles.label}>{labels[key]}</Text>
        <TextInput
          accessibilityLabel={labels[key]}
          value={form[key]}
          editable={!busy}
          onFocus={() => setFocused(key)}
          onBlur={() => setFocused(null)}
          onChangeText={value => onChange(key, value)}
          keyboardType={key === 'phone' ? 'phone-pad' : 'default'}
          keyboardAppearance="light"
          autoCapitalize="words"
          returnKeyType="done"
          style={[styles.field, styles.input, local.input]}
        />
      </View>
    );
  }

  return (
    <View style={[local.page, compact && local.compact, wide && local.landscape]} onLayout={event => setHeight(event.nativeEvent.layout.height)}>
      <View style={[styles.form, wide && local.wide]}>
        {!compact && <View style={local.logo}><Wordmark size={23} color="#101010" /></View>}
        {height >= 560 && (
          <Text accessibilityRole="header" style={[styles.heading, local.heading]}>
            {details ? 'Your details' : 'Create an account'}
          </Text>
        )}
        {!details ? (
          <>
            {height >= 530 && (
              <View>
                <ProviderButton provider="Google" signUp />
                <View style={local.divider} />
              </View>
            )}
            <View style={wide && !typing && local.row}>
              <View style={wide && !typing && local.column}>
                <AccountFields
                  signUp email={form.email} password={form.password} busy={busy}
                  onChange={(key, value) => { setProblem(''); onChange(key, value); }}
                  onSubmit={Keyboard.dismiss}
                />
              </View>
              {showConsent && (
                <Pressable
                  accessibilityRole="checkbox"
                  accessibilityState={{ checked: confirmed }}
                  onPress={() => setConfirmed(!confirmed)}
                  style={[local.confirm, wide && local.column]}
                >
                  <View style={[local.box, confirmed && local.selected]}>
                    {confirmed && <Text style={local.tick}>✓</Text>}
                  </View>
                  <Text style={local.note}>I’ll use made-up details and a unique test password for this demo.</Text>
                </Pressable>
              )}
            </View>
          </>
        ) : (
          <View style={wide && !typing && local.row}>
            <View style={wide && !typing && local.column}>
              <View style={[local.row, editing && focused !== 'name' && focused !== 'surname' && local.hidden]}>
                {field('name')}
                {field('surname')}
              </View>
              {field('phone')}
              {field('address')}
            </View>
            {showCards && (
              <View style={wide && local.column}>
                <Text style={styles.label}>Test card · No money will be charged</Text>
                {testCards.map(card => {
                  const selected = card.id === form.cardId;
                  return (
                    <Pressable key={card.id} disabled={busy} accessibilityRole="radio"
                      accessibilityState={{ checked: selected }}
                      onPress={() => onChange('cardId', card.id)}
                      style={[styles.provider, local.card, selected && local.checked]}>
                      <Text style={styles.label}>{card.name}</Text>
                      {selected && <Text style={styles.label}>✓</Text>}
                    </Pressable>
                  );
                })}
              </View>
            )}
          </View>
        )}
        {typing ? (
          <Pressable style={styles.submit} onPress={Keyboard.dismiss} accessibilityRole="button">
            <Text style={styles.submitText}>Done</Text>
          </Pressable>
        ) : (
          <>
            {!!(error || problem) && <Text accessibilityRole="alert" style={styles.error}>{error || problem}</Text>}
            <Pressable accessibilityRole="button" disabled={busy || !confirmed}
              onPress={details ? onSubmit : next}
              style={({ pressed }) => [styles.submit, !confirmed && local.disabled, (pressed || busy) && styles.pressed]}>
              <Text style={styles.submitText}>{busy ? 'Creating account…' : details ? 'Sign up' : 'Continue'}</Text>
            </Pressable>
          </>
        )}
        {height >= 580 && (
          <Pressable accessibilityRole="button" disabled={busy} onPress={onSignIn} style={styles.footer}>
            <Text style={styles.footerText}>Already registered? <Text style={styles.signUp}>Sign in</Text></Text>
          </Pressable>
        )}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel="Back" style={local.back} disabled={busy} onPress={back}>
        <LoginIcon name="back" />
      </Pressable>
    </View>
  );
}

const local = StyleSheet.create({
  page: { flex: 1, justifyContent: 'center', paddingHorizontal: 16, paddingTop: 36 },
  logo: { alignItems: 'center', marginBottom: 24 },
  heading: { marginBottom: 14 },
  divider: { height: 1, backgroundColor: '#EEE', marginVertical: 20 },
  back: { position: 'absolute', top: 0, left: 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  confirm: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14, minHeight: 44 },
  box: { borderWidth: 1, borderColor: '#999', borderRadius: 5, width: 20, height: 20, alignItems: 'center' },
  selected: { backgroundColor: '#101010', borderColor: '#101010' },
  tick: { color: '#FFF', fontWeight: '700' },
  note: { color: '#444', fontSize: 13, lineHeight: 18, flex: 1 },
  disabled: { backgroundColor: '#999' },
  row: { flexDirection: 'row', gap: 10 },
  compact: { paddingTop: 12 },
  landscape: { paddingTop: 0, paddingHorizontal: 48 },
  wide: { maxWidth: 760 },
  column: { flex: 1, minWidth: 0 },
  field: { marginBottom: 8 },
  input: { marginTop: 6 },
  hidden: { display: 'none' },
  card: { minHeight: 44, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 16 },
  checked: { backgroundColor: '#F5F5F5', borderColor: '#101010' },
});
