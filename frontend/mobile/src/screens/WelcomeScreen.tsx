import { displayFont } from '../theme/fonts';
import Wordmark from '../components/Wordmark';
import { Modal, ScrollView, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import GlassCard from '../components/GlassCard';
import { colors } from '../theme/colors';

type Props = {
  onClose: () => void;
};

export default function WelcomeScreen({ onClose }: Props) {
  return (
    <Modal animationType="fade" onRequestClose={onClose}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <ScrollView contentContainerStyle={styles.content}>
            <Wordmark size={26} />
            <GlassCard>
              <Text style={styles.title}>How to order</Text>
              <Text style={styles.body}>
                Browse as a guest. Sign in when you’re ready to order.
              </Text>
              <Text style={styles.body}>
                1. Pick a dish.{'\n'}
                2. Choose your sides and extras.{'\n'}
                3. Check your cart and delivery address before ordering.
              </Text>
              <AppButton title="Close guide" onPress={onClose} />
            </GlassCard>
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: 22, gap: 22 },
  title: { color: colors.text, fontSize: 38, fontFamily: displayFont },
  body: { color: colors.text, fontSize: 17, lineHeight: 26 },
});
