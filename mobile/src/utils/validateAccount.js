export function validateAccount(form, registering) {
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    return 'Enter a valid email address.';
  }
  if (!form.password.trim()) return 'Enter your password.';
  if (!registering) return '';

  if (form.password.length < 8) return 'Use at least 8 characters for your password.';
  if (!form.name.trim() || !form.surname.trim()) return 'Enter your name and surname.';
  const phone = form.phone.replace(/[\s()-]/g, '');
  if (!/^\+?\d{9,15}$/.test(phone)) return 'Enter a contact number with 9 to 15 digits.';
  if (!form.address.trim()) return 'Enter your delivery address.';
  if (!form.cardId) return 'Choose a test card.';
  return '';
}
