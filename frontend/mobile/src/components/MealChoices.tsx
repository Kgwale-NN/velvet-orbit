import type { Choices } from '../types/models';
import { StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = {
  meal: Choices;
};

export default function MealChoices({ meal }: Props) {
  const { side, drink, extras, removed } = meal;

  return (
    <View style={styles.details}>
      {side && <Text style={styles.text}>Side: {side.name}</Text>}
      {drink && <Text style={styles.text}>{drink.name}</Text>}
      {extras.length > 0 && (
        <Text style={styles.text}>Extras: {extras.map(extra => extra.name).join(', ')}</Text>
      )}
      {removed.length > 0 && (
        <Text style={styles.text}>Without: {removed.map(option => option.name).join(', ')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  details: { gap: 4 },
  text: { color: colors.text, fontSize: 15, lineHeight: 21 },
});
