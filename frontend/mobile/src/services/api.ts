import { sendRequest } from './http';

// Expo can override this address for local development.
const api = process.env.EXPO_PUBLIC_API_URL || 'https://velvet-orbit-api.onrender.com';

export function request<T extends object>(path: string, form?: object | null, token?: string) {
  return sendRequest<T>(api, path, form, token);
}
