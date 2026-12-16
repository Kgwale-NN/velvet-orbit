import { useEffect, useState } from 'react';
import { StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
import { Image } from 'expo-image';
import { useFonts } from 'expo-font';
import { Fredoka_600SemiBold } from '@expo-google-fonts/fredoka/600SemiBold';
import * as SplashScreen from 'expo-splash-screen';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import Wordmark from '../components/Wordmark';
import { colors } from '../theme/colors';
import type { Session } from '../types/models';
import AuthScreen from './AuthScreen';

type Props = {
  onBrowse: () => void;
  onLogin: (session: Session) => void;
};

const backgroundPhoto = require('../../assets/food/welcome.jpg');

export default function LandingScreen({ onBrowse, onLogin }: Props) {
  const [showLogin, setShowLogin] = useState(false);
  const [fontLoaded, fontError] = useFonts({ Fredoka_600SemiBold });
  const [photoReady, setPhotoReady] = useState(false);
  const [loadTimedOut, setLoadTimedOut] = useState(false);
  const ready = loadTimedOut || (photoReady && (fontLoaded || !!fontError));

  // Keep the menu accessible even if a device never reports the image loading.
  useEffect(() => {
    if (ready) return;
    const timer = setTimeout(() => setLoadTimedOut(true), 10000);
    return () => clearTimeout(timer);
  }, [ready]);

  const { width, height } = useWindowDimensions();
  // Align the long side of the photo with the long side of the screen.
  const portrait = height > width;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <View style={styles.backdrop} pointerEvents="none">
        <Image
          source={backgroundPhoto}
          contentFit="cover"
          transition={0}
          onDisplay={() => setPhotoReady(true)}
          onError={() => setPhotoReady(true)}
          style={{
            width: portrait ? height : width,
            height: portrait ? width : height,
            transform: [{ rotate: portrait ? '-90deg' : '0deg' }],
          }}
        />
        <LinearGradient
          colors={['rgba(0,0,0,0.45)', 'transparent', 'transparent', 'rgba(0,0,0,0.22)']}
          locations={[0, 0.28, 0.76, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      {ready && (
        <SafeAreaView style={styles.content} onLayout={() => SplashScreen.hide()}>
          <Wordmark size={44} />
          <View style={styles.actions}>
            <AppButton title="Browse the menu" onPress={onBrowse} />
            <AppButton title="Log in" secondary onPress={() => setShowLogin(true)} />
          </View>
        </SafeAreaView>
      )}
      {showLogin && <AuthScreen onClose={() => setShowLogin(false)} onSuccess={onLogin} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.pink },
  backdrop: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 24,
  },
  actions: { width: '100%', maxWidth: 462, paddingHorizontal: 16, gap: 10 },
});
