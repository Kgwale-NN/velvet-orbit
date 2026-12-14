import FormField from './FormField';
import OptionGroup from './OptionGroup';
import { testCards } from '../data/testCards';

export default function ProfileFields({ form, onChange }) {
  return (
    <>
      <FormField label="Name" value={form.name} onChangeText={text => onChange('name', text)} />
      <FormField label="Surname" value={form.surname} onChangeText={text => onChange('surname', text)} />
      <FormField label="Contact number" value={form.phone} keyboardType="phone-pad"
        onChangeText={text => onChange('phone', text)} />
      <FormField label="Delivery address" value={form.address} multiline
        onChangeText={text => onChange('address', text)} />
      <OptionGroup title="Choose a test card" options={testCards}
        selected={testCards.find(card => card.id === form.cardId)}
        onChange={card => onChange('cardId', card.id)} />
    </>
  );
}
