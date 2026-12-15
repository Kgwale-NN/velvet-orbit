import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  categories: string[];
  selected: string;
  onSelect: (category: string) => void;
};

export default function CategoryFilter({ categories, selected, onSelect }: Props) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}>
      {categories.map(category => {
        const active = category === selected;

        return (
          <Pressable
            key={category}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onSelect(category)}
            style={[styles.pill, active && styles.selected]}
          >
            <Text style={[styles.label, active && styles.selectedLabel]}>
              {category}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 16 },
  pill: {
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.glass,
  },
  label: { color: colors.accent, fontWeight: '600', fontSize: 16 },
  selected: { backgroundColor: colors.accent, borderColor: colors.accent },
  selectedLabel: { color: colors.green },
});
