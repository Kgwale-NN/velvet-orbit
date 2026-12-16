import { Pressable, StyleSheet } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { colors } from '../theme/colors';

type Props = {
  onPress: () => void;
  label?: string;
  disabled?: boolean;
};

export default function BackButton({ onPress, label = 'Back to menu', disabled = false }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      hitSlop={4}
      style={({ pressed }) => [styles.circle, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <Svg width={20} height={20} viewBox="0 0 20 20">
        <Path d="M13 3.5 6.5 10 13 16.5" fill="none" stroke={colors.text}
          strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Svg>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  circle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    marginLeft: 16,
    marginVertical: 8,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    shadowColor: colors.text,
    shadowOpacity: 0.12,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  pressed: { backgroundColor: colors.pink },
  disabled: { opacity: 0.45 },
});
