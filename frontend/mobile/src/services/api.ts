import { sendRequest } from './http';
import { Platform } from 'react-native';

// Android's emulator uses 10.0.2.2 to reach the development computer.
const host = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1';
const api = process.env.EXPO_PUBLIC_API_URL || `http://${host}:4000`;

export function request<T extends object>(path: string, form?: object | null, token?: string) {
  return sendRequest<T>(api, path, form, token);
}
