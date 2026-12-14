import { Modal, ScrollView, StyleSheet, Text } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FoodCard from '../components/FoodCard';
import { colors } from '../theme/colors';

export default function ItemScreen({ item, onClose }) {
  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <ScrollView contentContainerStyle={styles.content}>
            <Text style={styles.heading}>{item.category}</Text>
            <FoodCard item={item} />
            <AppButton title="Back to menu" onPress={onClose} />
          </ScrollView>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  heading: { color: colors.text, fontSize: 32, fontWeight: '800' },
});
