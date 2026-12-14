import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

export default function AppButton({ title, onPress }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, pressed && styles.pressed]}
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
