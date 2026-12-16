import { Text } from 'react-native';
import { isLoaded } from 'expo-font';
import { colors } from '../theme/colors';

export default function Wordmark({ size, color = colors.accent }: { size: number; color?: string }) {
  return (
    <Text
      accessibilityLabel="Velvet Orbit"
      allowFontScaling={false}
      numberOfLines={1}
      style={{
        fontSize: size,
        fontFamily: isLoaded('DMSans_500Medium') ? 'DMSans_500Medium' : undefined,
        transform: [{ scaleX: 1.1 }],
        letterSpacing: -size * 0.045,
        color,
        includeFontPadding: false,
      }}
    >
      velvetorbit
    </Text>
  );
}
