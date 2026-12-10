/**
 * DEMO AUTHENTICATION — NOT REAL SECURITY.
 * Users are stored in this browser's localStorage. Passwords are hashed with SHA-256
 * only so they are not stored as plain text; a real app must authenticate on a server.
 */
import { ApiError, remoteApi } from './apiClient';
import { clearKey, readJSON, wait, writeJSON } from './storage';

export const DEMO_CREDENTIALS = { email: 'demo@spycoders.dev', password: 'Demo@123' };

const randomId = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;

async function hashPassword(password) {
  // crypto.subtle only exists on https:// or localhost. Fall back to a simple hash elsewhere
  // (e.g. when students open the dev server from a phone on the LAN).
  if (globalThis.crypto?.subtle) {
    const bytes = new TextEncoder().encode(password);
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
  }
  let hash = 0;
  for (const char of password) hash = (hash * 31 + char.charCodeAt(0)) | 0;
  return `weak-${hash}`;
}

async function getUsers() {
  const users = readJSON('users', null);
  if (users) return users;
  const seeded = [
    {
      id: 'u-demo',
      name: 'Demo Student',
      email: DEMO_CREDENTIALS.email,
      phone: '9876543210',
      address: '42 React Street, Hooks Nagar',
      passwordHash: await hashPassword(DEMO_CREDENTIALS.password),
    },
  ];
  writeJSON('users', seeded);
  return seeded;
}

// Never put the password hash into the session object.
function toPublicUser(user) {
  const publicUser = { ...user };
  delete publicUser.passwordHash;
  return publicUser;
}

function createSession(user) {
  const session = { token: randomId(), user: toPublicUser(user) };
  writeJSON('session', session);
  return session;
}

export function getSession() {
  return readJSON('session', null);
}

export function logout() {
  clearKey('session');
}

export async function login({ email, password }) {
  await wait(500);
  const users = await getUsers();
  const user = users.find((u) => u.email === email.trim().toLowerCase());
  if (!user || user.passwordHash !== (await hashPassword(password))) {
    throw new ApiError('Incorrect email or password.', 401);
  }
  return createSession(user);
}

export async function register({ name, email, password }) {
  await wait(400);
  const users = await getUsers();
  const normalisedEmail = email.trim().toLowerCase();
  if (users.some((u) => u.email === normalisedEmail)) {
    throw new ApiError('An account with this email already exists.', 409);
  }

  // [Topic 13] A real POST request to a public test API. DummyJSON echoes the user back
  // (it does not really store it). If it is unreachable we still register locally.
  let remoteId = null;
  try {
    const [firstName, ...rest] = name.trim().split(' ');
    const { data } = await remoteApi.post('/users/add', {
      firstName,
      lastName: rest.join(' '),
      email: normalisedEmail,
    });
    remoteId = data.id;
  } catch {
    // Offline / API down: keep remoteId = null and continue with local registration.
  }

  const user = {
    id: randomId(),
    remoteId,
    name: name.trim(),
    email: normalisedEmail,
    phone: '',
    address: '',
    passwordHash: await hashPassword(password),
  };
  writeJSON('users', [...users, user]); // immutable: new array
  return createSession(user);
}

export async function updateProfile(userId, changes) {
  await wait(400);
  const users = await getUsers();
  const updatedUsers = users.map((u) => (u.id === userId ? { ...u, ...changes } : u));
  writeJSON('users', updatedUsers);
  const updated = updatedUsers.find((u) => u.id === userId);
  if (!updated) throw new ApiError('User not found.', 404);
  return createSession(updated);
}
