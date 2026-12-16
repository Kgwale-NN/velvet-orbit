import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAccount, validateCredentials } from '../src/utils/validateAccount.ts';

const credentials = { email: 'guest@example.com', password: 'test-only-123' };
const form = {
  ...credentials, name: 'Sam', surname: 'Example', phone: '0123456789',
  address: '1 Test Street', cardId: 'test-visa',
};

test('the first step accepts email and password before collecting delivery details', () => {
  assert.equal(validateCredentials(credentials, true), '');
  assert.match(validateCredentials({ ...credentials, email: 'guest' }, true), /email/);
  assert.match(validateCredentials({ ...credentials, password: 'short' }, true), /8 characters/);
  assert.equal(validateAccount(credentials, false), '');
});

test('registration requires every profile field and accepts only demo cards', () => {
  for (const field of Object.keys(form)) {
    assert.ok(validateAccount({ ...form, [field]: '' }, true), field);
  }
  assert.match(validateAccount({ ...form, phone: 'abc123' }, true), /contact number/);
  assert.match(validateAccount({ ...form, cardId: 'unknown' }, true), /test card/);
  assert.equal(validateAccount(form, true), '');
  assert.equal(validateAccount({ ...form, cardId: 'test-mastercard' }, true), '');
});
