import { useState } from 'react';
import { Image, StatusBar, StyleSheet, View, useWindowDimensions } from 'react-native';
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
  const { width, height } = useWindowDimensions();
  // Align the long side of the photo with the long side of the screen.
  const portrait = height > width;

  return (
    <View style={styles.screen}>
      <StatusBar barStyle="light-content" />
      <View style={styles.backdrop} pointerEvents="none">
        <Image
          source={backgroundPhoto}
          resizeMode="cover"
          resizeMethod="resize"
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
      <SafeAreaView style={styles.content}>
        <Wordmark size={44} />
        <View style={styles.actions}>
          <AppButton title="Browse the menu" onPress={onBrowse} />
          <AppButton title="Log in" secondary onPress={() => setShowLogin(true)} />
        </View>
      </SafeAreaView>
      {showLogin && <AuthScreen onClose={() => setShowLogin(false)} onSuccess={onLogin} />}
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.green },
  backdrop: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 24,
  },
  actions: { width: '84%', maxWidth: 420, gap: 12 },
});
