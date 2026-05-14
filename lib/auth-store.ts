"use client";

export const AUTH_USERS_KEY = "agri-vision-users";
export const AUTH_SESSION_KEY = "agri-vision-session";
export const AUTH_STORE_EVENT = "agri-vision-auth-updated";

export interface StoredUser {
  id: string;
  fullName: string;
  email: string;
  organization?: string;
  password: string;
  createdAt: string;
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  organization?: string;
}

export interface RegisterPayload {
  fullName: string;
  email: string;
  organization?: string;
  password: string;
}

function getApiBase() {
  return process.env.NEXT_PUBLIC_API_BASE || process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:8000";
}

function isBrowser() {
  return typeof window !== "undefined";
}

function emitAuthChange() {
  if (!isBrowser()) return;
  window.dispatchEvent(new Event(AUTH_STORE_EVENT));
}

function normalizeEmail(value: string) {
  return value.trim().toLowerCase();
}

const commonEmailDomains = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
  "live.com",
  "proton.me",
  "protonmail.com",
  "kledeemeduniversity.edu.in",
  "kletech.ac.in",
]);

const blockedEmailDomains = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "yopmail.com",
  "guerrillamail.com",
  "sharklasers.com",
  "throwawaymail.com",
  "dispostable.com",
  "fake.com",
  "invalid.com",
  "localhost",
]);

const validPublicTlds = new Set([
  "com",
  "org",
  "net",
  "edu",
  "gov",
  "mil",
  "in",
  "co",
  "io",
  "ai",
  "me",
  "dev",
  "info",
  "biz",
]);

export function validateGenuineEmail(email: string) {
  const normalized = normalizeEmail(email);
  const emailPattern = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/;

  if (!emailPattern.test(normalized)) {
    return "Enter a valid email address.";
  }

  const [localPart, domain] = normalized.split("@");
  const domainParts = domain.split(".");
  const tld = domainParts[domainParts.length - 1];

  if (
    blockedEmailDomains.has(domain) ||
    domainParts.some((part) => blockedEmailDomains.has(part)) ||
    ["test", "invalid", "localhost"].includes(tld)
  ) {
    return "Temporary or test email addresses are not allowed.";
  }

  if (localPart.length < 3 || /^\d+$/.test(localPart) || /(.)\1{5,}/.test(localPart)) {
    return "Use a genuine email address, not a random-looking address.";
  }

  if (!validPublicTlds.has(tld) && !commonEmailDomains.has(domain)) {
    return "Use a genuine email address with a valid domain.";
  }

  return "";
}

export const validateEmailBeforeSignup = validateGenuineEmail;

export function getStoredUsers(): StoredUser[] {
  if (!isBrowser()) {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(AUTH_USERS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    window.localStorage.removeItem(AUTH_USERS_KEY);
    return [];
  }
}

function saveStoredUsers(users: StoredUser[]) {
  if (!isBrowser()) return;
  window.localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
}

function toSessionUser(user: StoredUser): SessionUser {
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    organization: user.organization,
  };
}

export function getCurrentUser(): SessionUser | null {
  if (!isBrowser()) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    return parsed && typeof parsed === "object" ? (parsed as SessionUser) : null;
  } catch {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
    return null;
  }
}

export function hasStoredUsers() {
  return getStoredUsers().length > 0;
}

export function setCurrentUser(user: SessionUser | null) {
  if (!isBrowser()) return;

  if (user) {
    window.localStorage.setItem(AUTH_SESSION_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(AUTH_SESSION_KEY);
  }

  emitAuthChange();
}

export function registerUser(payload: RegisterPayload): SessionUser {
  throw new Error("Use registerUserAsync in the frontend.");
}

export function loginUser(email: string, password: string): SessionUser {
  throw new Error("Use loginUserAsync in the frontend.");
}

export function logoutUser() {
  setCurrentUser(null);
}

async function parseError(response: Response) {
  const payload = await response.json().catch(() => null);
  return payload?.detail || "Request failed.";
}

export async function registerUserAsync(payload: RegisterPayload): Promise<SessionUser> {
  const emailError = validateGenuineEmail(payload.email);
  if (emailError) {
    throw new Error(emailError);
  }

  const response = await fetch(`${getApiBase()}/api/auth/register`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const user = (await response.json()) as SessionUser;
  setCurrentUser(user);
  return user;
}

export async function loginUserAsync(email: string, password: string): Promise<SessionUser> {
  const emailError = validateGenuineEmail(email);
  if (emailError) {
    throw new Error(emailError);
  }

  const response = await fetch(`${getApiBase()}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: normalizeEmail(email),
      password,
    }),
  });

  if (!response.ok) {
    throw new Error(await parseError(response));
  }

  const user = (await response.json()) as SessionUser;
  setCurrentUser(user);
  return user;
}
