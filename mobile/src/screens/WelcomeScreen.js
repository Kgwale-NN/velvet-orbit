import { useState } from 'react';
import { ScrollView, StatusBar, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import GlassCard from '../components/GlassCard';
import { colors } from '../theme/colors';

export default function WelcomeScreen() {
  const [showGuide, setShowGuide] = useState(false);

  return (
    <LinearGradient colors={colors.background} style={styles.screen}>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={styles.screen}>
        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.brand}>VELVET ORBIT</Text>
          <GlassCard>
            <Text style={styles.title}>What are you craving?</Text>
            <Text style={styles.body}>
              Browse as a guest. Sign in when you’re ready to order.
            </Text>
            {showGuide && (
              <Text style={styles.body}>
                1. Pick a dish.{'\n'}
                2. Choose your sides and extras.{'\n'}
                3. Check your cart and delivery address before ordering.
              </Text>
            )}
            <AppButton
              title={showGuide ? 'Close guide' : 'How to order'}
              onPress={() => setShowGuide(!showGuide)}
            />
          </GlassCard>
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 22, gap: 22 },
  brand: { color: colors.plum, fontWeight: '800', letterSpacing: 4 },
  title: { color: colors.text, fontSize: 38, fontWeight: '800' },
  body: { color: colors.text, fontSize: 17, lineHeight: 26 },
});
