import { control } from '../theme/controls';
import { displayFont } from '../theme/fonts';
import { colors } from '../theme/colors';
import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
  form: { width: '100%', maxWidth: 430, alignSelf: 'center', gap: 14 },
  group: { gap: 12 },
  tight: { gap: 6 },
  row: { flexDirection: 'row', gap: 10 },
  column: { flex: 1, minWidth: 0 },
  heading: { color: colors.text, fontSize: 24, fontFamily: displayFont, letterSpacing: -0.8, textAlign: 'center' },
  label: { color: colors.text, fontSize: 14, fontWeight: '500' },
  field: { borderWidth: 1, backgroundColor: colors.white, borderColor: colors.border, borderRadius: control.borderRadius, marginTop: 6 },
  input: { color: colors.text, fontSize: 16, height: control.minHeight, paddingHorizontal: 14, paddingVertical: 0 },
  short: { height: 38 },
  eye: { width: 44, alignItems: 'center', justifyContent: 'center' },
  card: { minHeight: control.minHeight, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  cardText: { fontSize: 13, color: colors.text, fontWeight: '500', textAlign: 'center' },
  selected: { backgroundColor: colors.pink, borderColor: colors.text },
  error: { color: colors.danger, fontSize: 14 },
  footerText: { textAlign: 'center', fontSize: 14, color: colors.text },
  signUp: { textDecorationLine: 'underline', fontWeight: '500' },
});
