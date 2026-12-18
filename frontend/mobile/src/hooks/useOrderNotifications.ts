import { useEffect } from 'react';
import { Alert, AppState } from 'react-native';
import { request } from '../services/api';
import type { PastOrder } from '../types/models';

export function useOrderNotifications(token: string | undefined, enabled: boolean) {
  useEffect(() => {
    if (!token || !enabled) return;
    let previous = new Map<string, string>();
    let active = true;
    let loading = false;

    async function checkOrders() {
      if (loading || AppState.currentState !== 'active') return;
      loading = true;
      const result = await request<{ orders: PastOrder[] }>('/orders', null, token);
      loading = false;
      if (!active || !('orders' in result) || AppState.currentState !== 'active') return;
      const changes = result.orders.filter(order =>
        previous.has(order.number) && previous.get(order.number) !== order.status
      );
      previous = new Map(result.orders.map(order => [order.number, order.status]));
      if (changes.length) {
        Alert.alert('Order update', changes.map(order => order.number + ' · ' + order.status).join('\n'));
      }
    }

    checkOrders();
    const timer = setInterval(checkOrders, 30000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [token, enabled]);
}
