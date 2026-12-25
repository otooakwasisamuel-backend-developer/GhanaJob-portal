import type {
  ApplicationStatus,
  CandidateProfile,
  ContactMessage,
  ContactMessageStatus,
  ContactRequest,
  ContactRequestStatus,
  Job,
  JobAlert,
  JobApplication,
  JobStatus,
  PlatformSettings,
  UserAccount,
  UserRole,
} from '../types';

// Auth token is fetched strictly in memory from Clerk (never written to localStorage/sessionStorage).
let tokenProvider: (() => Promise<string | null>) | null = null;

export function setTokenProvider(provider: (() => Promise<string | null>) | null) {
  tokenProvider = provider;
}

export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  status: number;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (tokenProvider) {
    try {
      const token = await tokenProvider();
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }
    } catch {
      // ignore token lookup error
    }
  }

  try {
    const res = await fetch(path, { ...init, headers });
    const json = (await res.json().catch(() => ({}))) as T & { error?: string };
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        error: json.error || `Request failed (${res.status}).`,
      };
    }
    return { ok: true, status: res.status, data: json };
  } catch {
    return {
      ok: false,
      status: 0,
      error: 'Unable to reach the server. Please check your connection and try again.',
    };
  }
}

export interface BootstrapResponse {
  dbConfigured: boolean;
  dbConnected: boolean;
  clerkConfigured?: boolean;
  clerkPublishableKey?: string;
  dbError?: string;
  jobs: Job[];
  profiles: CandidateProfile[];
  profilesCount?: number;
  settings: PlatformSettings;
}

export interface AuthSessionResponse {
  user: UserAccount;
  savedJobIds: string[];
  appliedJobIds: string[];
  shortlistedIds: string[];
  alerts: JobAlert[];
  applications?: JobApplication[];
}

export interface MeResponse {
  needsOnboarding: boolean;
  clerkProfile?: { name: string; email: string };
  user?: UserAccount;
  savedJobIds?: string[];
  appliedJobIds?: string[];
  shortlistedIds?: string[];
  alerts?: JobAlert[];
  applications?: JobApplication[];
}

export const api = {
  bootstrap: () => request<BootstrapResponse>('/api/bootstrap'),

  me: () => request<MeResponse>('/api/auth/me'),

  onboard: (payload: {
    name: string;
    role: 'candidate' | 'employer';
    companyName?: string;
  }) =>
    request<AuthSessionResponse>('/api/auth/onboard', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateMe: (patch: Partial<UserAccount>) =>
    request<{ user: UserAccount }>('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  getJobs: () => request<{ jobs: Job[] }>('/api/jobs'),

  createJob: (job: Omit<Job, 'id' | 'date'>) =>
    request<{ job: Job; needsApproval: boolean }>('/api/jobs', {
      method: 'POST',
      body: JSON.stringify(job),
    }),

  updateJob: (jobId: string, patch: { status?: JobStatus; isFeatured?: boolean }) =>
    request<{ job: Job }>(`/api/jobs/${encodeURIComponent(jobId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteJob: (jobId: string) =>
    request<{ ok: boolean }>(`/api/jobs/${encodeURIComponent(jobId)}`, {
      method: 'DELETE',
    }),

  getProfiles: () => request<{ profiles: CandidateProfile[]; profilesCount?: number }>('/api/profiles'),

  createProfile: (profile: Omit<CandidateProfile, 'id' | 'code'>) =>
    request<{ profile: CandidateProfile }>('/api/profiles', {
      method: 'POST',
      body: JSON.stringify(profile),
    }),

  updateProfile: (profileId: string, patch: Partial<CandidateProfile>) =>
    request<{ profile: CandidateProfile }>(`/api/profiles/${encodeURIComponent(profileId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteProfile: (profileId: string) =>
    request<{ ok: boolean }>(`/api/profiles/${encodeURIComponent(profileId)}`, {
      method: 'DELETE',
    }),

  getApplications: () => request<{ applications: JobApplication[] }>('/api/applications'),

  applyJob: (payload: {
    jobId: string;
    applicantName: string;
    applicantEmail: string;
    phone?: string;
    cvFileName?: string;
    coverNote?: string;
  }) =>
    request<{ application: JobApplication }>('/api/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  updateApplicationStatus: (appId: string, status: ApplicationStatus) =>
    request<{ application: JobApplication }>(`/api/applications/${encodeURIComponent(appId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  toggleSavedJob: (jobId: string) =>
    request<{ savedJobIds: string[]; saved: boolean }>(
      `/api/users/saved-jobs/${encodeURIComponent(jobId)}`,
      { method: 'POST' },
    ),

  toggleShortlist: (profileId: string) =>
    request<{ shortlistedIds: string[]; shortlisted: boolean }>(
      `/api/users/shortlist/${encodeURIComponent(profileId)}`,
      { method: 'POST' },
    ),

  createAlert: (alert: Omit<JobAlert, 'id' | 'createdAt'>) =>
    request<{ alert: JobAlert }>('/api/alerts', {
      method: 'POST',
      body: JSON.stringify(alert),
    }),

  deleteAlert: (alertId: string) =>
    request<{ ok: boolean }>(`/api/alerts/${encodeURIComponent(alertId)}`, {
      method: 'DELETE',
    }),

  getAdminUsers: () => request<{ users: UserAccount[] }>('/api/admin/users'),

  updateAdminUser: (accountId: string, patch: { role?: UserRole; status?: 'active' | 'suspended' }) =>
    request<{ user: UserAccount }>(`/api/admin/users/${encodeURIComponent(accountId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  deleteAdminUser: (accountId: string) =>
    request<{ ok: boolean }>(`/api/admin/users/${encodeURIComponent(accountId)}`, {
      method: 'DELETE',
    }),

  updateSettings: (patch: Partial<PlatformSettings>) =>
    request<{ settings: PlatformSettings }>('/api/settings', {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),

  createContactRequest: (profileId: string, message?: string) =>
    request<{ contactRequest: ContactRequest }>('/api/contact-requests', {
      method: 'POST',
      body: JSON.stringify({ profileId, message }),
    }),

  getAdminContactRequests: () =>
    request<{ contactRequests: ContactRequest[] }>('/api/admin/contact-requests'),

  updateAdminContactRequest: (requestId: string, status: ContactRequestStatus) =>
    request<{ contactRequest: ContactRequest }>(
      `/api/admin/contact-requests/${encodeURIComponent(requestId)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
    ),

  deleteAdminContactRequest: (requestId: string) =>
    request<{ ok: boolean }>(`/api/admin/contact-requests/${encodeURIComponent(requestId)}`, {
      method: 'DELETE',
    }),

  createContactMessage: (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }) =>
    request<{ contactMessage: ContactMessage }>('/api/contact-messages', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAdminContactMessages: () =>
    request<{ contactMessages: ContactMessage[] }>('/api/admin/contact-messages'),

  updateAdminContactMessage: (messageId: string, status: ContactMessageStatus) =>
    request<{ contactMessage: ContactMessage }>(
      `/api/admin/contact-messages/${encodeURIComponent(messageId)}`,
      { method: 'PATCH', body: JSON.stringify({ status }) },
    ),

  deleteAdminContactMessage: (messageId: string) =>
    request<{ ok: boolean }>(`/api/admin/contact-messages/${encodeURIComponent(messageId)}`, {
      method: 'DELETE',
    }),
};
