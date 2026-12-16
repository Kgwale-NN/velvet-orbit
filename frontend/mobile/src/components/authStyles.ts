import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 430, alignSelf: 'center', gap: 14 },
  group: { gap: 12 },
  tight: { gap: 6 },
  row: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, minWidth: 0 },
  heading: { color: '#111', fontSize: 24, fontFamily: displayFont, letterSpacing: -0.8, textAlign: 'center' },
  label: { color: '#292929', fontSize: 14, fontWeight: '500' },
  field: { borderWidth: 1, borderColor: '#D9D9D9', borderRadius: 12, marginTop: 6 },
  input: { color: '#101010', fontSize: 16, height: 46, paddingHorizontal: 14, paddingVertical: 0 },
  short: { height: 38 },
  eye: { width: 44, alignItems: 'center', justifyContent: 'center' },
  card: { minHeight: 44, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cardText: { fontSize: 13, color: '#292929', fontWeight: '500', textAlign: 'center' },
  selected: { backgroundColor: colors.pink, borderColor: colors.text },
  error: { color: '#AC1D2C', fontSize: 14 },
  submit: { backgroundColor: '#101010', minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  submitText: { fontSize: 14, fontWeight: '600', color: '#FFFFFF' },
  pressed: { opacity: 0.65 },
  footerText: { textAlign: 'center', fontSize: 14, color: '#424242' },
  signUp: { textDecorationLine: 'underline', fontWeight: '500' },
});
