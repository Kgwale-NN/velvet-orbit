import type { MenuItem, Meal, CartEntry } from '../types/models';
import { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import AppButton from '../components/AppButton';
import FoodCard from '../components/FoodCard';
import GlassCard from '../components/GlassCard';
import OptionGroup from '../components/OptionGroup';
import QuantitySelector from '../components/QuantitySelector';
import { colors } from '../theme/colors';
import { getUnitPrice } from '../utils/pricing';

type Props = {
  item: MenuItem;
  meal?: CartEntry;
  onClose: () => void;
  onSave: (meal: Meal) => void;
};

export default function ItemScreen({ item, meal, onClose, onSave }: Props) {
  // When editing, start with the choices already saved in the cart.
  const [side, setSide] = useState(meal?.side ?? item.sides?.[0]);
  const [drink, setDrink] = useState(meal?.drink ?? item.drinks?.[0]);
  const [extras, setExtras] = useState(meal?.extras ?? []);
  const [removed, setRemoved] = useState(meal?.removed ?? []);
  const [quantity, setQuantity] = useState(meal?.quantity ?? 1);

  const unitPrice = getUnitPrice(item, drink, extras);
  const total = unitPrice * quantity;

  function saveMeal() {
    onSave({ item, side, drink, extras, removed, quantity, unitPrice });
  }

  return (
    <Modal animationType="slide" onRequestClose={onClose}>
      <LinearGradient colors={colors.background} style={styles.screen}>
        <SafeAreaView style={styles.screen}>
          <Pressable accessibilityRole="button" onPress={onClose}>
            <Text style={styles.back}>{meal ? '‹  Back to cart' : '‹  Back to menu'}</Text>
          </Pressable>
          <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
            <FoodCard item={item} />
            <GlassCard>
              {item.sides && (
                <OptionGroup
                  title="Choose one side · Included"
                  options={item.sides}
                  selected={side}
                  onChange={setSide}
                />
              )}
              {item.drinks && (
                <OptionGroup
                  title="Choose a drink"
                  options={item.drinks}
                  selected={drink}
                  onChange={setDrink}
                />
              )}
              <OptionGroup
                title="Add extras"
                options={item.extras}
                selected={extras}
                onChange={setExtras}
                multiple
              />
              {item.removable && (
                <OptionGroup
                  title="Remove ingredients"
                  options={item.removable}
                  selected={removed}
                  onChange={setRemoved}
                  multiple
                />
              )}
            </GlassCard>
          </ScrollView>
          <View style={styles.footer}>
            <View style={styles.row}>
              <Text style={styles.price}>R{unitPrice} each</Text>
              <QuantitySelector quantity={quantity} onChange={setQuantity} />
            </View>
            <AppButton
              title={`${meal ? 'Save changes' : 'Add to cart'} · R${total}`}
              onPress={saveMeal}
            />
          </View>
        </SafeAreaView>
      </LinearGradient>
    </Modal>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 20, gap: 18 },
  back: { color: colors.accent, fontSize: 17, fontWeight: '700', padding: 16 },
  footer: {
    backgroundColor: colors.glass,
    borderTopWidth: 1,
    borderColor: colors.border,
    padding: 16,
    gap: 12,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  price: { color: colors.text, fontSize: 18, fontWeight: '700' },
});
