import { useState } from 'react';
import { Keyboard, Pressable, Text, TextInput, View } from 'react-native';
import { testCards } from '../data/testCards';
import AccountFields, { type FieldProps } from './AccountFields';
import { styles } from './authStyles';

type Props = FieldProps & {
  wide: boolean;
  limitedSpace: boolean;
  editing: boolean;
};

const labels = {
  name: 'Name',
  surname: 'Surname',
  phone: 'Contact number',
  address: 'Delivery address',
};

export default function SignUpForm({ wide, editing, limitedSpace, ...props }: Props) {
  const { form, busy, compact, onChange } = props;
  const [editingContact, setEditingContact] = useState(true);
  const spacing = compact ? styles.tight : styles.group;

  function field(key: keyof typeof labels) {
    return (
      <View style={(key === 'name' || key === 'surname') && styles.column}>
        <Text style={styles.label}>{labels[key]}</Text>
        <TextInput
          accessibilityLabel={labels[key]}
          style={[styles.field, styles.input, compact && styles.short]}
          value={form[key]}
          onFocus={() => setEditingContact(true)}
          editable={!busy}
          keyboardType={key === 'phone' ? 'phone-pad' : 'default'}
          keyboardAppearance="light"
          autoCapitalize="words"
          onChangeText={value => onChange(key, value)}
          returnKeyType="done"
        />
      </View>
    );
  }

  return (
    <View style={wide ? styles.row : spacing}>
      <View style={[spacing, wide && styles.column, limitedSpace && !editingContact && { display: 'none' }]}>
        <View style={styles.row}>
          {field('name')}
          {field('surname')}
        </View>
        {field('phone')}
        {field('address')}
      </View>
      <View style={[spacing, wide && styles.column, limitedSpace && editingContact && { display: 'none' }]}>
        <AccountFields {...props} onFocus={() => setEditingContact(false)} registering onSubmit={Keyboard.dismiss} />
        {!editing && (
          <View>
            <Text style={styles.label}>Test card · No money will be charged</Text>
            <View style={styles.row}>
              {testCards.map(card => {
                const selected = form.cardId === card.id;
                return (
                  <Pressable
                    key={card.id}
                    accessibilityRole="radio"
                    accessibilityState={{ checked: selected }}
                    disabled={busy}
                    onPress={() => onChange('cardId', card.id)}
                    style={[styles.field, styles.column, styles.card, selected && styles.selected]}
                  >
                    <Text style={[styles.cardText, selected && styles.white]}>
                      {card.name.replace('Test ', '')}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}
      </View>
    </View>
  );
}
