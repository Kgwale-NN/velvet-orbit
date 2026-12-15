import type { Profile, AccountForm, User, Session } from '../types/models';
import { request } from './api';

export function signIn(email: string, password: string) {
  return request<Session>('/login', { email, password });
}

export function register(form: AccountForm) {
  return request<Session>('/register', form);
}

export function signOut(token: string) {
  return request('/logout', {}, token);
}

export function getProfile(token: string) {
  return request<{ user: User }>('/me', null, token);
}

export function saveProfile(token: string, form: Profile) {
  return request<{ user: User }>('/me', form, token);
}
