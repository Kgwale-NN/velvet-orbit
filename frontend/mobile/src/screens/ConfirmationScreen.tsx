import { displayFont } from '../theme/fonts';
import type { Receipt } from '../types/models';
import { ScrollView, StyleSheet, Text } from 'react-native';
import BackButton from '../components/BackButton';
import GlassCard from '../components/GlassCard';
import { colors } from '../theme/colors';

type Props = {
  order: Receipt;
  onDone: () => void;
};

export default function ConfirmationScreen({ order, onDone }: Props) {
  return (
    <>
      <BackButton onPress={onDone} />
      <ScrollView contentContainerStyle={styles.page}>
        <GlassCard>
          <Text style={styles.check}>✓</Text>
          <Text accessibilityRole="header" style={styles.heading}>Order received</Text>
          <Text style={styles.number}>{order.number}</Text>
          <Text style={styles.label}>Deliver to</Text>
          <Text style={styles.address}>{order.address}</Text>
          <Text style={styles.number}>Total R{order.total}</Text>
          <Text style={styles.label}>{order.paymentStatus === 'PayPal Sandbox' ? 'PayPal Sandbox payment confirmed.' : 'Test card payment confirmed.'} No money was charged.</Text>
        </GlassCard>
      </ScrollView>
    </>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, justifyContent: 'center', padding: 22 },
  check: { color: colors.text, fontSize: 42, textAlign: 'center' },
  heading: { fontSize: 30, fontFamily: displayFont, color: colors.text, textAlign: 'center' },
  number: { fontSize: 22, fontWeight: '700', color: colors.text, textAlign: 'center' },
  label: { color: colors.text, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  address: { color: colors.text, fontSize: 18, textAlign: 'center' },
});
