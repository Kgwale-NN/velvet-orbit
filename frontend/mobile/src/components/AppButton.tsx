import { Pressable, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
};

export default function AppButton({ title, onPress, disabled = false, secondary = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        secondary && styles.secondary,
        (pressed || disabled) && styles.pressed,
      ]}
    >
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.accent,
    padding: 17,
    borderRadius: 30,
  },
  secondary: { backgroundColor: colors.text },
  pressed: { opacity: 0.8 },
  label: {
    color: colors.green,
    fontWeight: '700',
    fontSize: 17,
    textAlign: 'center',
  },
});
