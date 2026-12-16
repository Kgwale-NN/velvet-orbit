import test from 'node:test';
import assert from 'node:assert/strict';
import { getMenuTabs } from '../src/data/menuTabs.ts';

test('guests can browse, use the cart and open either account form', () => {
  assert.deepEqual(getMenuTabs(false), ['Menu', 'Cart', 'Sign in', 'Sign up']);
});

test('customers see orders and profile in place of sign-in and registration', () => {
  assert.deepEqual(getMenuTabs(true), ['Menu', 'Cart', 'Orders', 'Profile']);
});
