import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

export default function OptionGroup({ title, options, selected, onChange, multiple = false }) {
  function choose(option) {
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
            <Text style={[styles.name, active && styles.light]}>{option.name}</Text>
            {option.price > 0 && (
              <Text style={[styles.price, active && styles.light]}>+R{option.price}</Text>
            )}
            <Text accessible={false} style={[styles.mark, active && styles.light]}>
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
  heading: { color: colors.text, fontWeight: '700', fontSize: 18, marginTop: 4 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.glass,
    borderRadius: 18,
    padding: 13,
    gap: 8,
  },
  active: { backgroundColor: colors.plum },
  name: { flex: 1, fontSize: 16, color: colors.text },
  price: { fontWeight: '600', color: colors.plum },
  mark: { fontSize: 19, color: colors.plum },
  light: { color: colors.white },
});
