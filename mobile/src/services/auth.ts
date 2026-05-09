import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import api from './api';
import { clearAuthToken, saveAuthToken, saveCurrentUser } from './session';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  username?: string;
  role: 'user' | 'admin';
}

export interface AuthResponse {
  token?: string;
  user: AuthUser;
}

type OfflineUserRecord = AuthUser & {
  password: string;
};

const OFFLINE_USERS_STORAGE_KEY = 'offline_auth_users_v1';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-z0-9._]{3,30}$/;
const PHONE_REGEX = /^\d{8,15}$/;

const isNetworkError = (error: unknown): boolean =>
  axios.isAxiosError(error) && !error.response;

const normalizeEmail = (value: string): string => value.trim().toLowerCase();
const normalizeUsername = (value: string): string =>
  value.trim().replace(/^@+/, '').toLowerCase();
const normalizeIdentifier = (value: string): string => value.trim().toLowerCase();
const normalizePhone = (value: string): string => value.replace(/\D/g, '');

const loadOfflineUsers = async (): Promise<OfflineUserRecord[]> => {
  const raw = await AsyncStorage.getItem(OFFLINE_USERS_STORAGE_KEY);
  if (!raw) return [];

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is OfflineUserRecord =>
        Boolean(item) &&
        typeof item.id === 'string' &&
        typeof item.name === 'string' &&
        typeof item.email === 'string' &&
        typeof item.username === 'string' &&
        typeof item.phone === 'string' &&
        typeof item.role === 'string' &&
        typeof item.password === 'string',
    );
  } catch {
    await AsyncStorage.removeItem(OFFLINE_USERS_STORAGE_KEY);
    return [];
  }
};

const saveOfflineUsers = async (users: OfflineUserRecord[]): Promise<void> => {
  await AsyncStorage.setItem(OFFLINE_USERS_STORAGE_KEY, JSON.stringify(users));
};

const toAuthUser = (record: OfflineUserRecord): AuthUser => ({
  id: record.id,
  name: record.name,
  email: record.email,
  username: record.username,
  phone: record.phone,
  role: record.role,
});

const persistAuthSession = async (data: AuthResponse): Promise<void> => {
  await Promise.all([
    saveCurrentUser(data.user),
    data.token ? saveAuthToken(data.token) : clearAuthToken(),
  ]);
};

const registerOfflineUser = async (
  usernameInput: string,
  fullNameInput: string,
  phoneInput: string,
  emailInput: string,
  password: string,
): Promise<AuthResponse> => {
  const username = normalizeUsername(usernameInput);
  const fullName = fullNameInput.trim();
  const phone = normalizePhone(phoneInput);
  const email = normalizeEmail(emailInput);

  if (!USERNAME_REGEX.test(username)) {
    throw new Error(
      'Username must be 3-30 chars and use letters, numbers, dot, or underscore',
    );
  }

  if (!EMAIL_REGEX.test(email)) {
    throw new Error('Provide a valid email');
  }

  if (fullName.length < 2 || fullName.length > 60) {
    throw new Error('Full name must be 2-60 chars');
  }

  if (!PHONE_REGEX.test(phone)) {
    throw new Error('Phone must contain 8-15 digits');
  }

  if (password.length < 8 || password.length > 64) {
    throw new Error('Password must be 8-64 chars');
  }

  const users = await loadOfflineUsers();
  if (users.some((user) => user.email === email)) {
    throw new Error('Email already in use');
  }

  if (users.some((user) => user.username === username)) {
    throw new Error('Username already taken');
  }

  const newUser: OfflineUserRecord = {
    id: `offline-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: fullName,
    email,
    username,
    phone,
    role: 'user',
    password,
  };

  await saveOfflineUsers([...users, newUser]);
  return { user: toAuthUser(newUser) };
};

const loginOfflineUser = async (
  identifierInput: string,
  passwordInput: string,
): Promise<AuthResponse> => {
  const identifier = normalizeIdentifier(identifierInput);
  const password = String(passwordInput || '');

  if (!identifier) {
    throw new Error('Provide an email or username');
  }

  if (!password) {
    throw new Error('Password is required');
  }

  const users = await loadOfflineUsers();
  const matchedUser = users.find(
    (user) => user.email === identifier || user.username === identifier,
  );

  if (!matchedUser || matchedUser.password !== password) {
    throw new Error('Invalid email or password');
  }

  return { user: toAuthUser(matchedUser) };
};

const toErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return 'Network Error: backend is unreachable. Start server and set EXPO_PUBLIC_API_URL to your PC IP (example: http://192.168.1.10:3000).';
    }
    const responseError =
      (error.response?.data as { message?: string; error?: string } | undefined)?.message ||
      (error.response?.data as { message?: string; error?: string } | undefined)?.error;
    if (responseError) return responseError;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};

export const loginUser = async (
  identifier: string,
  password: string,
): Promise<AuthResponse> => {
  try {
    const response = await api.post<AuthResponse>('/api/auth/login', {
      email: identifier.trim().toLowerCase(),
      password,
    });
    await persistAuthSession(response.data);
    return response.data;
  } catch (error) {
    if (isNetworkError(error)) {
      const offlineAuth = await loginOfflineUser(identifier, password);
      await persistAuthSession(offlineAuth);
      return offlineAuth;
    }
    throw new Error(toErrorMessage(error, 'Login failed'));
  }
};

export const registerUser = async (
  username: string,
  fullName: string,
  phone: string,
  email: string,
  password: string,
): Promise<AuthResponse> => {
  try {
    const response = await api.post<AuthResponse>('/api/auth/register', {
      username: username.trim().toLowerCase(),
      fullName: fullName.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      password,
    });
    return response.data;
  } catch (error) {
    if (isNetworkError(error)) {
      return registerOfflineUser(username, fullName, phone, email, password);
    }
    throw new Error(toErrorMessage(error, 'Registration failed'));
  }
};
