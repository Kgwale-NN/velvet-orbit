import AppButton from './AppButton';
import { ScrollView, StyleSheet } from 'react-native';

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
          <AppButton
            key={category}
            title={category}
            selected={active}
            secondary={!active}
            onPress={() => onSelect(category)}
          />
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingVertical: 16 },
});
