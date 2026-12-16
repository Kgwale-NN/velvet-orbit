import { StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { colors } from '../theme/colors';

// children means everything we put inside <GlassCard> and </GlassCard>.
type Props = {
  children: React.ReactNode;
};

export default function GlassCard({ children }: Props) {
  return (
    <BlurView intensity={35} tint="light" style={styles.card}>
      {children}
    </BlurView>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.glass,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: 32,
    overflow: 'hidden',
    padding: 24,
    gap: 16,
  },
});
