import { createHash } from 'node:crypto';

// The demo menu is in rand. PayPal Sandbox uses USD at a fixed demo rate.
const base = 'https://api-m.sandbox.paypal.com';

type PayPalOrder = {
  id: string;
  status: string;
  links?: { rel: string; href: string }[];
  purchase_units?: {
    custom_id: string;
    payments?: { captures?: {
      id: string; status: string; amount: { currency_code: string; value: string };
    }[] };
  }[];
};

export async function paypalCheckout(uid: string, hash: string, total: number, paypalId?: string) {
  const { PAYPAL_CLIENT_ID, PAYPAL_CLIENT_SECRET, RENDER_EXTERNAL_URL, PUBLIC_URL } = process.env;
  const origin = RENDER_EXTERNAL_URL || PUBLIC_URL;
  if (!PAYPAL_CLIENT_ID || !PAYPAL_CLIENT_SECRET || !origin) {
    return { error: 'PayPal Sandbox is not configured yet. Choose a test card or contact the restaurant.' };
  }
  const ref = createHash('sha256').update(uid + ':' + hash).digest('hex');
  const value = (total / 20).toFixed(2);
  const credentials = Buffer.from(PAYPAL_CLIENT_ID + ':' + PAYPAL_CLIENT_SECRET).toString('base64');
  const auth = await fetch(base + '/v1/oauth2/token', {
    method: 'POST',
    headers: { Authorization: 'Basic ' + credentials, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
    signal: AbortSignal.timeout(8000),
  });
  if (!auth.ok) throw new Error('PayPal authentication failed');
  const { access_token } = await auth.json() as { access_token: string };

  async function call(path: string, body?: object): Promise<PayPalOrder> {
    const response = await fetch(base + '/v2/checkout/orders' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Authorization: 'Bearer ' + access_token,
        'Content-Type': 'application/json',
        Prefer: 'return=representation',
        ...(body && { 'PayPal-Request-Id': (path ? 'pay-' : 'new-') + ref.slice(0, 32) }),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) throw new Error('PayPal order request failed');
    return await response.json() as PayPalOrder;
  }

  if (!paypalId) {
    const order = await call('', {
      intent: 'CAPTURE',
      purchase_units: [{ custom_id: ref, amount: { currency_code: 'USD', value } }],
      payment_source: { paypal: { experience_context: {
        shipping_preference: 'NO_SHIPPING',
        user_action: 'CONTINUE',
        return_url: origin + '/paypal/return',
        cancel_url: origin + '/paypal/cancel',
      } } },
    });
    const approvalUrl = order.links?.find(link => ['payer-action', 'approve'].includes(link.rel))?.href;
    if (!approvalUrl || !order.id || new URL(approvalUrl).origin !== 'https://www.sandbox.paypal.com') {
      throw new Error('Missing PayPal approval link');
    }
    return { paypalId: order.id, approvalUrl };
  }

  if (!/^[A-Z0-9]{8,32}$/.test(paypalId)) return { error: 'Invalid PayPal order.' };
  const path = '/' + paypalId;
  let order = await call(path);
  if (order.purchase_units?.[0]?.custom_id !== ref) return { error: 'This payment does not match your cart.' };
  if (order.status === 'APPROVED') order = await call(path + '/capture', {});
  const capture = order.purchase_units?.[0]?.payments?.captures?.[0];
  if (order.status !== 'COMPLETED' || !capture?.id || capture.status !== 'COMPLETED' ||
      capture.amount.currency_code !== 'USD' || capture.amount.value !== value) {
    return { error: 'Payment is not complete. Approve it in PayPal Sandbox and try again.' };
  }
  return { reference: capture.id };
}
