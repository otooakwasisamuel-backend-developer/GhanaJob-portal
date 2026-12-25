import { createClerkClient, verifyToken, type User as ClerkUser } from '@clerk/backend';
import type { UserAccount, UserRole } from '../src/types.ts';

export function isClerkConfigured(): boolean {
  return Boolean(process.env.CLERK_SECRET_KEY?.trim());
}

export function getClerkPublishableKey(): string {
  const candidates = [
    process.env.VITE_CLERK_PUBLISHABLE_KEY,
    process.env.CLERK_PUBLISHABLE_KEY,
    process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  ];
  for (const raw of candidates) {
    const trimmed = typeof raw === 'string' ? raw.trim() : '';
    // Strictly allow only public Clerk publishable keys (pk_*) to be exposed to the browser.
    if (trimmed.startsWith('pk_')) {
      return trimmed;
    }
  }
  return '';
}

function getClerkSecretKey(): string | null {
  const key = process.env.CLERK_SECRET_KEY?.trim();
  return key || null;
}

export function getClerkClient() {
  const secretKey = getClerkSecretKey();
  if (!secretKey) return null;
  return createClerkClient({ secretKey });
}

export async function verifyClerkBearerToken(token: string): Promise<{ sub: string } | null> {
  const secretKey = getClerkSecretKey();
  if (!secretKey || !token) return null;
  try {
    const payload = await verifyToken(token, { secretKey });
    if (typeof payload.sub !== 'string' || !payload.sub.trim()) {
      return null;
    }
    return { sub: payload.sub.trim() };
  } catch {
    return null;
  }
}

export function extractClerkPrimaryEmail(clerkUser: ClerkUser): {
  email: string;
  verified: boolean;
} {
  const primaryId = clerkUser.primaryEmailAddressId;
  const primary =
    clerkUser.emailAddresses.find((e) => e.id === primaryId) || clerkUser.emailAddresses[0];
  if (!primary) return { email: '', verified: false };
  return {
    email: primary.emailAddress.trim().toLowerCase(),
    verified: primary.verification?.status === 'verified',
  };
}

export function extractClerkDisplayName(clerkUser: ClerkUser): string {
  const parts = [clerkUser.firstName, clerkUser.lastName]
    .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
    .map((v) => v.trim());
  if (parts.length > 0) return parts.join(' ').slice(0, 120);
  if (typeof clerkUser.username === 'string' && clerkUser.username.trim()) {
    return clerkUser.username.trim().slice(0, 120);
  }
  const { email } = extractClerkPrimaryEmail(clerkUser);
  return email ? email.split('@')[0].slice(0, 120) : 'User';
}

export function extractClerkTrustedRole(clerkUser: ClerkUser): UserRole | null {
  const raw = clerkUser.publicMetadata?.role;
  if (raw === 'admin' || raw === 'employer' || raw === 'candidate') {
    return raw;
  }
  return null;
}

export function sanitizeString(value: unknown, maxLen = 400): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

export function sanitizeStringArray(value: unknown, maxItems = 30, maxLen = 120): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim().slice(0, maxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

export function isValidEmail(email: string): boolean {
  return email.length <= 200 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function sanitizeSafeUrl(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  try {
    const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
    const parsed = new URL(withScheme);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return undefined;
    }
    return parsed.toString().slice(0, 300);
  } catch {
    return undefined;
  }
}

export interface DbUserDoc extends UserAccount {
  clerkUserId?: string;
  savedJobIds?: string[];
  appliedJobIds?: string[];
  shortlistedIds?: string[];
}

export function toPublicUser(doc: DbUserDoc): UserAccount {
  return {
    id: doc.id,
    name: doc.name,
    email: doc.email,
    role: doc.role,
    companyName: doc.companyName,
    companyIndustry: doc.companyIndustry,
    companyWebsite: doc.companyWebsite,
    companyDescription: doc.companyDescription,
    phone: doc.phone,
    location: doc.location,
    status: doc.status === 'suspended' ? 'suspended' : 'active',
    createdAt: doc.createdAt,
  };
}
