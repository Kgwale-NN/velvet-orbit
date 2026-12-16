import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAccount } from '../src/utils/validateAccount.ts';

const credentials = { email: 'guest@example.com', password: 'test-only-123' };
const form = {
  ...credentials, name: 'Sam', surname: 'Example', phone: '0123456789',
  address: '1 Test Street', cardId: 'test-visa',
};

test('sign-in requires only email and password', () => {
  const login = { ...credentials, name: '', surname: '', phone: '', address: '', cardId: '' };
  assert.match(validateAccount({ ...login, email: 'guest' }, false), /email/);
  assert.match(validateAccount({ ...login, password: '' }, false), /password/);
  assert.equal(validateAccount(login, false), '');
});

test('registration requires every profile field and accepts only demo cards', () => {
  assert.match(validateAccount({ ...form, password: 'short' }, true), /8 characters/);
  for (const field of Object.keys(form)) {
    assert.ok(validateAccount({ ...form, [field]: '' }, true), field);
  }
  assert.match(validateAccount({ ...form, phone: 'abc123' }, true), /contact number/);
  assert.match(validateAccount({ ...form, cardId: 'unknown' }, true), /test card/);
  assert.equal(validateAccount(form, true), '');
  assert.equal(validateAccount({ ...form, cardId: 'test-mastercard' }, true), '');
});
