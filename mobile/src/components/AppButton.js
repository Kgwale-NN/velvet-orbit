import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

export default function AppButton({ title, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, (pressed || disabled) && styles.pressed]}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.plum,
    padding: 17,
    borderRadius: 30,
  },
  pressed: { opacity: 0.8 },
  label: {
    color: colors.white,
    fontWeight: '700',
    fontSize: 17,
    textAlign: 'center',
  },
});
