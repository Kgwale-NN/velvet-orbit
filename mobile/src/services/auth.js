import { request } from './api';

export function signIn(email, password) {
  return request('/login', { email, password });
}

export function register(form) {
  return request('/register', form);
}

export function signOut(token) {
  return request('/logout', {}, token);
}

export function getProfile(token) {
  return request('/me', null, token);
}

export function saveProfile(token, form) {
  return request('/me', form, token);
}
