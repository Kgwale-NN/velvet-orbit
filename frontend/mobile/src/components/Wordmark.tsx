import { displayFont } from '../theme/fonts';
import { Text } from 'react-native';
import { isLoaded } from 'expo-font';
import { colors } from '../theme/colors';

export default function Wordmark({ size, color = colors.pink }: { size: number; color?: string }) {
  return (
    <Text
      accessibilityLabel="Velvet Orbit"
      allowFontScaling={false}
      numberOfLines={1}
      style={{
        fontSize: size,
        fontFamily: isLoaded(displayFont) ? displayFont : undefined,
        letterSpacing: -size * 0.025,
        color,
        includeFontPadding: false,
      }}
    >
      velvetorbit
    </Text>
  );
}
