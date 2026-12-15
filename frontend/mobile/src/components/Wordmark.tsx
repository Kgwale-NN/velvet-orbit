import { Text } from 'react-native';
import { useFonts } from 'expo-font';
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium';
import { colors } from '../theme/colors';

export default function Wordmark({ size }: { size: number }) {
  const [loaded, error] = useFonts({ DMSans_500Medium });

  return (
    <Text
      accessibilityLabel="Velvet Orbit"
      allowFontScaling={false}
      numberOfLines={1}
      style={{
        fontSize: size,
        fontFamily: loaded ? 'DMSans_500Medium' : undefined,
        opacity: loaded || error ? 1 : 0,
        transform: [{ scaleX: 1.1 }],
        letterSpacing: -size * 0.045,
        color: colors.accent,
        includeFontPadding: false,
      }}
    >
      velvetorbit
    </Text>
  );
}
