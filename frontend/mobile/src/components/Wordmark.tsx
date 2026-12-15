import { Text } from 'react-native';
import { colors } from '../theme/colors';

export default function Wordmark({ size }: { size: number }) {
  return (
    <Text
      accessibilityLabel="Velvet Orbit"
      allowFontScaling={false}
      numberOfLines={1}
      style={{
        fontSize: size,
        fontWeight: '600',
        letterSpacing: -size * 0.045,
        color: colors.accent,
        includeFontPadding: false,
      }}
    >
      velvetorbit
    </Text>
  );
}
