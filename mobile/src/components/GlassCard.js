import { StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../theme/colors';

// children means everything we put inside <GlassCard> and </GlassCard>.
export default function GlassCard({ children }) {
  return (
    <BlurView intensity={35} tint="light" style={styles.card}>
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.white,
    borderWidth: 1,
    borderRadius: 32,
    overflow: 'hidden',
    padding: 24,
    gap: 16,
  },
});
