import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Ellipse, Path } from 'react-native-svg';
import { colors } from '../theme/colors';
import { displayFont } from '../theme/fonts';
import AppButton from './AppButton';
import Wordmark from './Wordmark';

function ShoppingBag() {
  const { width, height } = useWindowDimensions();
  const size = Math.min(248, width * 0.65, height * 0.33);

  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 240 240">
        <Ellipse cx="119" cy="222" rx="86" ry="6" fill="#F9EDF1" />
        {/* Back handle, inside of the bag and folded sides */}
        <Path d="M98 62V31L106 25L157 30L165 37V72" fill="none" stroke="#C16D87" strokeWidth="10" />
        <Path d="M49 45L218 65L217 181L189 219L25 190Z" fill="#A94F6C" />
        <Path d="M49 45L79 62L31 61L25 190L52 168Z" fill="#F6CAD7" />
        <Path d="M218 65L176 77L194 85L189 219L217 181Z" fill="#CE7893" />
        <Path d="M189 219L192 169L217 181Z" fill="#B65975" />
        {/* Front handle and panel */}
        <Path d="M81 78V49L89 43L138 49L146 56V85" fill="none" stroke={colors.pink} strokeWidth="10" />
        <Path d="M31 61L194 85L189 219L25 190Z" fill={colors.pink} />
      </Svg>
      <View style={styles.logo}>
        <Wordmark size={size * 0.104} color={colors.text} />
      </View>
    </View>
  );
}

export default function EmptyCart({ onBrowse }: { onBrowse: () => void }) {
  return (
    <View style={styles.content}>
      <ShoppingBag />
      <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={styles.title}>
        Your cart is empty
      </Text>
      <Text style={styles.description}>
        When you add a dish from our menu, it’ll appear here. You can change your order before checkout.
      </Text>
      <AppButton title="Browse menu" onPress={onBrowse} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  content: { alignItems: 'center', paddingHorizontal: 18, paddingVertical: 24 },
  logo: { position: 'absolute', left: '12%', width: '67%', top: '50%', height: '16%',
    alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '9deg' }] },
  title: { color: colors.text, fontFamily: displayFont, fontSize: 28, textAlign: 'center', marginTop: 18 },
  description: { color: colors.text, fontSize: 15, lineHeight: 21, maxWidth: 320, textAlign: 'center', marginTop: 6 },
  button: { marginTop: 26, paddingHorizontal: 26 },
});
