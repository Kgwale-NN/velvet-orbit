import Wordmark from '../components/Wordmark';
import { colors } from '../theme/colors';
import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo, Animated, Easing, StatusBar, StyleSheet,
  useWindowDimensions,
} from 'react-native';

type Props = {
  onFinish: () => void;
};

export default function SplashScreen({ onFinish }: Props) {
  const { width, height } = useWindowDimensions();
  const scale = useRef(new Animated.Value(1)).current;
  const opacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    let active = true;
    const zoom = (toValue: number, duration: number) =>
      Animated.timing(scale, {
        toValue,
        duration,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: true,
      });

    const animation = Animated.sequence([
      zoom(0.68, 1900),
      zoom(0.76, 1050),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }),
    ]);

    async function start() {
      const reduceMotion = await AccessibilityInfo.isReduceMotionEnabled();
      if (!active) return;
      if (reduceMotion) return onFinish();

      animation.start(({ finished }) => {
        if (finished && active) onFinish();
      });
    }

    start().catch(() => { if (active) onFinish(); });
    return () => {
      active = false;
      animation.stop();
    };
  }, [onFinish, opacity, scale]);

  // Draw at the largest size and scale down to keep the lettering sharp.
  const logoSize = Math.min(width, height, 500) * 0.17;

  return (
    <Animated.View style={[styles.screen, { opacity }]} accessibilityViewIsModal>
      <StatusBar barStyle="light-content" />
      <Animated.View style={{ transform: [{ scale }] }}>
        <Wordmark size={logoSize} />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
