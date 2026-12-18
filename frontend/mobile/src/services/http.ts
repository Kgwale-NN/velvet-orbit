type Failure = { error: string; expired?: boolean };

export async function sendRequest<T extends object>(
  api: string,
  path: string,
  form?: object | null,
  token?: string,
): Promise<(T & { error?: never; expired?: never }) | Failure> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  // The free demo server needs time to wake up after inactivity.
  const timer = setTimeout(() => controller.abort(), 90000);
  try {
    const response = await fetch(api + path, {
      method: form ? 'POST' : 'GET',
      headers,
      body: form ? JSON.stringify(form) : undefined,
      signal: controller.signal,
    });
    const result = await response.json() as (T & { error?: never; expired?: never }) | Failure;
    if (response.status === 401) return { error: result.error ?? 'Please sign in again.', expired: true };
    return result;
  } catch {
    return { error: 'Cannot reach the server. Check the server and network.' };
  } finally {
    clearTimeout(timer);
  }
}
