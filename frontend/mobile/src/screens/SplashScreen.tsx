import { useEffect, useRef } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Image, StatusBar, StyleSheet,
  useWindowDimensions,
} from 'react-native';

type Props = {
  onFinish: () => void;
};

export default function SplashScreen({ onFinish }: Props) {
  const { width, height } = useWindowDimensions();
  const scale = useRef(new Animated.Value(1.38)).current;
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
      zoom(0.94, 1900),
      zoom(1.05, 1050),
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

  // Only show the wordmark in the supplied 292 x 586 reference.
  // The phone draws its own status bar and home indicator.
  const unit = Math.min(width, height, 500) / 260;

  return (
    <Animated.View style={[styles.screen, { opacity }]} accessibilityViewIsModal>
      <StatusBar barStyle="light-content" />
      <Animated.View style={{
        width: 164 * unit,
        height: 40 * unit,
        overflow: 'hidden',
        transform: [{ scale }],
      }}>
        <Image
          source={require('../../assets/branding/splash-reference.png')}
          accessibilityLabel="sweetgreen"
          fadeDuration={0}
          resizeMode="stretch"
          style={{
            position: 'absolute',
            width: 292 * unit,
            height: 586 * unit,
            left: -65 * unit,
            top: -282 * unit,
          }}
        />
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  screen: {
    ...StyleSheet.absoluteFill,
    backgroundColor: '#00463C',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
