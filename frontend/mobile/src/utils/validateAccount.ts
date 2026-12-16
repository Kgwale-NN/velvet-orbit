import type { Profile, AccountForm } from '../types/models';
import { testCards } from '../data/testCards.ts';

function validateEmail(form: Profile) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validateCredentials(form: AccountForm, registering: boolean) {
  const error = validateEmail(form);
  if (error) return error;
  if (!form.password.trim()) return 'Enter your password.';
  if (!registering) return '';

  if (form.password.length < 8) return 'Use at least 8 characters for your password.';
  return '';
}

export function validateAccount(form: AccountForm, registering: boolean) {
  const error = validateCredentials(form, registering);
  if (error || !registering) return error;
  return validateProfile(form);
}

export function validateProfile(form: Profile) {
  const error = validateEmail(form);
  if (error) return error;
  if (!form.name.trim() || !form.surname.trim()) return 'Enter your name and surname.';
  const phone = form.phone.replace(/[\s()-]/g, '');
  if (!/^\+?\d{9,15}$/.test(phone)) return 'Enter a contact number with 9 to 15 digits.';
  if (!form.address.trim()) return 'Enter your delivery address.';
  if (!testCards.some(card => card.id === form.cardId)) return 'Choose a test card.';
  return '';
}
