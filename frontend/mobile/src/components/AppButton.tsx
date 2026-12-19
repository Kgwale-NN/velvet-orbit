import { control } from '../theme/controls';
import { Pressable, StyleSheet, Text, type StyleProp, type ViewStyle } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  title: string;
  icon?: React.ReactNode;
  onPress: () => void;
  disabled?: boolean;
  secondary?: boolean;
  accessibilityLabel?: string;
  selected?: boolean;
  style?: StyleProp<ViewStyle>;
};

export default function AppButton({
  title, icon, onPress, disabled = false, secondary = false, accessibilityLabel, selected, style,
}: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? title}
      accessibilityState={{ disabled, selected }}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        !!icon && styles.withIcon,
        secondary && styles.secondary,
        style,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon}
      <Text style={styles.label}>{title}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.pink,
    ...control,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  withIcon: { flexDirection: 'row', gap: 8 },
  secondary: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  pressed: { opacity: 0.75 },
  disabled: { opacity: 0.45 },
  label: {
    color: colors.text,
    fontWeight: '600',
    fontSize: 14,
    textAlign: 'center',
  },
});
