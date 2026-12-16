import { control } from '../theme/controls';
import { displayFont } from '../theme/fonts';
import type { Choice } from '../types/models';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props<T> = {
  title: string;
  options: T[];
} & (
  | { multiple: true; selected: T[]; onChange: (choices: T[]) => void }
  | { multiple?: false; selected?: T; onChange: (choice: T) => void }
);

export default function OptionGroup<T extends Choice>(props: Props<T>) {
  const { title, options, selected, onChange, multiple } = props;
  function choose(option: T) {
    if (!multiple) {
      onChange(option);
    } else if (selected.includes(option)) {
      onChange(selected.filter(choice => choice !== option));
    } else {
      onChange([...selected, option]);
    }
  }

  return (
    <View style={styles.group}>
      <Text style={styles.heading}>{title}</Text>
      {options.map(option => {
        const active = multiple ? selected.includes(option) : selected === option;

        return (
          <Pressable
            key={option.name}
            accessibilityRole={multiple ? 'checkbox' : 'radio'}
            accessibilityState={{ checked: active }}
            onPress={() => choose(option)}
            style={[styles.row, active && styles.active]}
          >
            <Text style={[styles.name, active && styles.selectedText]}>{option.name}</Text>
            {(option.price ?? 0) > 0 && (
              <Text style={[styles.price, active && styles.selectedText]}>+R{option.price}</Text>
            )}
            <Text accessible={false} style={[styles.mark, active && styles.selectedText]}>
              {active ? '✓' : multiple ? '□' : '○'}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  heading: { color: colors.text, fontFamily: displayFont, fontSize: 18, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    ...control,
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 13,
    gap: 8,
  },
  active: { backgroundColor: colors.pink },
  name: { flex: 1, fontSize: 16, color: colors.text },
  price: { fontWeight: '600', color: colors.text },
  mark: { fontSize: 19, color: colors.text },
  selectedText: { color: colors.text },
});
