import { testCards } from '../data/testCards.js';

function validateEmail(form) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return 'Enter a valid email address.';
  }
  return '';
}

export function validateAccount(form, registering) {
  const error = validateEmail(form);
  if (error) return error;
  if (!form.password.trim()) return 'Enter your password.';
  if (!registering) return '';

  if (form.password.length < 8) return 'Use at least 8 characters for your password.';
  return validateProfile(form);
}

export function validateProfile(form) {
  const error = validateEmail(form);
  if (error) return error;
  if (!form.name.trim() || !form.surname.trim()) return 'Enter your name and surname.';
  const phone = form.phone.replace(/[\s()-]/g, '');
  if (!/^\+?\d{9,15}$/.test(phone)) return 'Enter a contact number with 9 to 15 digits.';
  if (!form.address.trim()) return 'Enter your delivery address.';
  if (!testCards.some(card => card.id === form.cardId)) return 'Choose a test card.';
  return '';
}
