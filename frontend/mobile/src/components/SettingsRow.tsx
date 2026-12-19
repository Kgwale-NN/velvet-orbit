import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SymbolView } from 'expo-symbols';
import { colors } from '../theme/colors';

const icons = {
  person: { ios: 'person.fill', android: 'person' },
  address: { ios: 'mappin.circle.fill', android: 'location_on' },
  card: { ios: 'creditcard.fill', android: 'credit_card' },
  notifications: { ios: 'bell.fill', android: 'notifications' },
  theme: { ios: 'paintpalette.fill', android: 'palette' },
  help: { ios: 'questionmark.circle.fill', android: 'help' },
} as const;

type Props = {
  icon: keyof typeof icons;
  title: string;
  value?: string;
  expanded?: boolean;
  disabled?: boolean;
  onPress: () => void;
};

export default function SettingsRow({ icon, title, value, expanded, disabled, onPress }: Props) {
  const symbol = icons[icon];
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button"
      accessibilityState={{ disabled, expanded }}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.icon, icon === 'person' && styles.avatar]}>
        <SymbolView name={{ ...symbol, web: symbol.android }} size={20} tintColor={colors.text} />
      </View>
      <Text style={styles.title}>{title}</Text>
      {!!value && <Text style={styles.value} numberOfLines={1}>{value}</Text>}
      <SymbolView size={17} tintColor={colors.text} name={expanded
        ? { ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }
        : { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' }} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', paddingVertical: 14,
    paddingHorizontal: 16, gap: 12 },
  pressed: { backgroundColor: '#FCEEF2' },
  icon: { width: 30, height: 30, justifyContent: 'center', alignItems: 'center' },
  avatar: { borderRadius: 15, backgroundColor: '#FCE6ED' },
  title: { flex: 1, color: colors.text, fontSize: 15, fontWeight: '600' },
  value: { maxWidth: '38%', fontSize: 14, color: '#655D61' },
});
