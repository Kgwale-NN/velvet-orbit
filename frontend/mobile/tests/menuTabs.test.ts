import test from 'node:test';
import assert from 'node:assert/strict';
import { getMenuTabs } from '../src/data/menuTabs.ts';

test('guests see only Menu, Cart and Settings', () => {
  assert.deepEqual(getMenuTabs(false), ['Menu', 'Cart', 'Settings']);
});

test('signed-in customers also see Orders', () => {
  assert.deepEqual(getMenuTabs(true), ['Menu', 'Cart', 'Orders', 'Settings']);
});
