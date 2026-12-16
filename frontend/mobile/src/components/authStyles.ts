import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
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
