import type { Profile } from '../types/models';
import FormField from './FormField';
import OptionGroup from './OptionGroup';
import { testCards } from '../data/testCards';

type Props = {
  form: Profile;
  onChange: (field: keyof Profile, value: string) => void;
};

export function ContactFields({ form, onChange }: Props) {
  return (
    <>
      <FormField label="Name" value={form.name} onChangeText={text => onChange('name', text)} />
      <FormField label="Surname" value={form.surname} onChangeText={text => onChange('surname', text)} />
      <FormField label="Contact number" value={form.phone} keyboardType="phone-pad"
        onChangeText={text => onChange('phone', text)} />
    </>
  );
}

export function AddressField({ form, onChange }: Props) {
  return <FormField label="Delivery address" value={form.address} multiline
    onChangeText={text => onChange('address', text)} />;
}

export function CardField({ form, onChange }: Props) {
  return <OptionGroup title="Choose a test card" options={testCards}
    selected={testCards.find(card => card.id === form.cardId)}
    onChange={card => onChange('cardId', card.id)} />;
}
