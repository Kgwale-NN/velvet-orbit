import test from 'node:test';
import assert from 'node:assert/strict';
import { itemCountLabel, orderTab } from '../src/utils/orderHistory.ts';

test('only completed and cancelled orders move to past orders', () => {
  for (const status of ['Received', 'Preparing', 'Out for delivery']) {
    assert.equal(orderTab(status), 'Upcoming orders');
  }
  for (const status of ['Delivered', 'Cancelled']) {
    assert.equal(orderTab(status), 'Past orders');
  }
});

test('receipt count includes every portion of each meal', () => {
  assert.equal(itemCountLabel([{ quantity: 1 }]), '1 item');
  assert.equal(itemCountLabel([{ quantity: 2 }, { quantity: 1 }]), '3 items');
});
