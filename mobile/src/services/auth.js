import { Platform } from 'react-native';

// Android's emulator uses 10.0.2.2 to reach the development computer.
const host = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const api = process.env.EXPO_PUBLIC_API_URL || `http://${host}:4000`;

async function request(path, form, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(api + path, {
      method: form ? 'POST' : 'GET',
      headers,
      body: form ? JSON.stringify(form) : undefined,
      signal: controller.signal,
    });
    return await response.json();
  } catch {
    return { error: 'Cannot reach the account server. Check the server and network.' };
  } finally {
    clearTimeout(timer);
  }
}

export function signIn(email, password) {
  return request('/login', { email, password });
}

export function register(form) {
  return request('/register', form);
}

export function signOut(token) {
  return request('/logout', {}, token);
}
