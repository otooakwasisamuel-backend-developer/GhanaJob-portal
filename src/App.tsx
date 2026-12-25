import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@clerk/react';
import { CheckCircle2 } from 'lucide-react';
import type {
  ActiveModal,
  ApplicationStatus,
  AuthRedirectContext,
  CandidateProfile,
  ContactMessage,
  ContactMessageStatus,
  ContactRequest,
  ContactRequestStatus,
  Job,
  JobAlert,
  JobApplication,
  JobFilters,
  JobStatus,
  PageRoute,
  PlatformSettings,
  UserAccount,
  UserRole,
} from './types';
import { COMPANIES, INITIAL_JOBS } from './data/mockData';
import { api, setTokenProvider } from './utils/api';
import { getDashboardRoute } from './utils/auth';
import { Layout } from './components/Layout';
import { Modals } from './components/Modals';
import { HomePage } from './pages/HomePage';
import { JobsPage } from './pages/JobsPage';
import { JobDetailPage } from './pages/JobDetailPage';
import { EmployersPage } from './pages/EmployersPage';
import { CvLibraryPage } from './pages/CvLibraryPage';
import { InfoPages } from './pages/InfoPages';
import { AuthPage } from './pages/AuthPage';
import { CandidateDashboard } from './pages/CandidateDashboard';
import { EmployerDashboard } from './pages/EmployerDashboard';
import { AdminDashboard } from './pages/AdminDashboard';

const DEFAULT_FILTERS: JobFilters = {
  query: '',
  category: [],
  industry: [],
  education: [],
  experience: [],
  contractType: [],
  region: [],
  language: [],
  companyId: undefined,
  quickGroup: 'all',
};

const DEFAULT_SETTINGS: PlatformSettings = {
  requireJobApproval: false,
  allowPublicSignup: true,
  announcement: '',
};

const PROTECTED_ROUTES: Record<string, { role: UserRole; mode: 'login' | 'register'; message: string }> = {
  'candidate-dashboard': {
    role: 'candidate',
    mode: 'register',
    message: 'Please sign up or sign in as a Candidate to access the Candidate Dashboard.',
  },
  'employer-dashboard': {
    role: 'employer',
    mode: 'register',
    message: 'Please sign up or sign in as an Employer to access the Employer Dashboard.',
  },
  'admin-dashboard': {
    role: 'admin',
    mode: 'login',
    message: 'Please sign in as an Admin to access the Admin Dashboard.',
  },
};

function readCookiePref(): boolean {
  try {
    return localStorage.getItem('ghj_cookie_ok') === 'true';
  } catch {
    return false;
  }
}

function routeToPath(route: PageRoute, jobId?: string): string {
  if (route === 'home') return '/';
  if (route === 'job-detail' && jobId) return `/jobs/${encodeURIComponent(jobId)}`;
  return `/${route}`;
}

const KNOWN_APP_ROUTES = new Set<string>([
  'jobs',
  'employers',
  'cvs',
  'about',
  'faq',
  'contact',
  'sitemap',
  'auth',
  'candidate-dashboard',
  'employer-dashboard',
  'admin-dashboard',
]);

function parseLocation(): { route: PageRoute; jobId?: string } {
  const pathnameClean = window.location.pathname.replace(/\/+$/, '').replace(/^\/+/, '').trim();
  if (pathnameClean) {
    if (pathnameClean === 'home') return { route: 'home' };
    if (pathnameClean.startsWith('jobs/')) {
      const id = pathnameClean.slice(5).trim();
      if (id) return { route: 'job-detail', jobId: decodeURIComponent(id) };
    }
    if (KNOWN_APP_ROUTES.has(pathnameClean)) {
      return { route: pathnameClean as PageRoute };
    }
    return { route: 'home' };
  }

  // Only inspect hash for legacy /#/route links when at the root path (never hijack Clerk hash sub-routes).
  const hashClean = window.location.hash.replace(/^#\/?/, '').trim();
  if (hashClean.startsWith('jobs/')) {
    const id = hashClean.slice(5).trim();
    if (id) return { route: 'job-detail', jobId: decodeURIComponent(id) };
  }
  if (KNOWN_APP_ROUTES.has(hashClean)) {
    return { route: hashClean as PageRoute };
  }
  return { route: 'home' };
}

function pushPath(route: PageRoute, jobId?: string, replace = false) {
  const nextPath = routeToPath(route, jobId);
  if (replace) {
    window.history.replaceState(null, '', nextPath);
    return;
  }
  if (window.location.pathname !== nextPath || window.location.hash) {
    window.history.pushState(null, '', nextPath);
  }
}

interface ClerkBridgeProps {
  onStateChange: (state: {
    isLoaded: boolean;
    isSignedIn: boolean;
    getToken: () => Promise<string | null>;
    signOut: () => Promise<void>;
  }) => void;
}

const ClerkSessionBridge: React.FC<ClerkBridgeProps> = ({ onStateChange }) => {
  const { isLoaded, isSignedIn, getToken, signOut } = useAuth();
  const callbackRef = useRef(onStateChange);
  callbackRef.current = onStateChange;

  useEffect(() => {
    setTokenProvider(isSignedIn ? () => getToken() : null);
    callbackRef.current({
      isLoaded,
      isSignedIn: Boolean(isSignedIn),
      getToken: () => getToken(),
      signOut: () => signOut(),
    });
  }, [isLoaded, isSignedIn, getToken, signOut]);

  return null;
};

interface AppProps {
  clerkConfigured?: boolean;
}

export default function App({ clerkConfigured = false }: AppProps) {
  const [routeState, setRouteState] = useState<{ route: PageRoute; jobId?: string }>(() => parseLocation());
  const [filters, setFilters] = useState<JobFilters>(DEFAULT_FILTERS);
  const [modal, setModal] = useState<ActiveModal>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [authRedirect, setAuthRedirect] = useState<AuthRedirectContext | null>(null);

  const [dbConnected, setDbConnected] = useState<boolean>(true);
  const [clerkReady, setClerkReady] = useState<boolean>(!clerkConfigured);
  const [isClerkSignedIn, setIsClerkSignedIn] = useState<boolean>(false);
  const [needsOnboarding, setNeedsOnboarding] = useState<boolean>(false);
  const [onboardingProfile, setOnboardingProfile] = useState<{ name: string; email: string } | null>(null);
  const [authError, setAuthError] = useState<string | null>(null);
  const clerkSignOutRef = useRef<(() => Promise<void>) | null>(null);
  const lastHydratedRef = useRef<boolean>(false);
  const authRedirectRef = useRef<AuthRedirectContext | null>(null);
  authRedirectRef.current = authRedirect;
  const currentRouteRef = useRef<PageRoute>(routeState.route);
  currentRouteRef.current = routeState.route;

  const [user, setUser] = useState<UserAccount | null>(null);
  const [accounts, setAccounts] = useState<UserAccount[]>([]);
  const [jobs, setJobs] = useState<Job[]>(INITIAL_JOBS);
  const [profiles, setProfiles] = useState<CandidateProfile[]>([]);
  const [totalProfilesCount, setTotalProfilesCount] = useState<number>(0);
  const [applications, setApplications] = useState<JobApplication[]>([]);
  const [contactRequests, setContactRequests] = useState<ContactRequest[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [alerts, setAlerts] = useState<JobAlert[]>([]);
  const [platformSettings, setPlatformSettings] = useState<PlatformSettings>(DEFAULT_SETTINGS);
  const [cookieDismissed, setCookieDismissed] = useState<boolean>(() => readCookiePref());

  const notify = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((curr) => (curr === msg ? null : curr));
    }, 3600);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    const res = await api.bootstrap();
    if (!res.ok || !res.data) {
      setDbConnected(false);
      return;
    }
    setDbConnected(res.data.dbConnected);
    setJobs(res.data.jobs);
    setProfiles(res.data.profiles);
    setTotalProfilesCount(res.data.profilesCount ?? res.data.profiles.length);
    setPlatformSettings(res.data.settings);
  }, []);

  const refreshRoleData = useCallback(async (role: UserRole) => {
    const [jobsRes, profilesRes, appsRes] = await Promise.all([
      api.getJobs(),
      api.getProfiles(),
      api.getApplications(),
    ]);
    if (jobsRes.ok && jobsRes.data) setJobs(jobsRes.data.jobs);
    if (profilesRes.ok && profilesRes.data) {
      setProfiles(profilesRes.data.profiles);
      setTotalProfilesCount(profilesRes.data.profilesCount ?? profilesRes.data.profiles.length);
    }
    if (appsRes.ok && appsRes.data) setApplications(appsRes.data.applications);

    if (role === 'admin') {
      const [usersRes, reqsRes, msgsRes] = await Promise.all([
        api.getAdminUsers(),
        api.getAdminContactRequests(),
        api.getAdminContactMessages(),
      ]);
      if (usersRes.ok && usersRes.data) setAccounts(usersRes.data.users);
      if (reqsRes.ok && reqsRes.data) setContactRequests(reqsRes.data.contactRequests);
      if (msgsRes.ok && msgsRes.data) setContactMessages(msgsRes.data.contactMessages);
    }
  }, []);

  useEffect(() => {
    void refreshBootstrap();
  }, [refreshBootstrap]);

  const clearSessionState = useCallback(() => {
    setUser(null);
    setAccounts([]);
    setProfiles([]);
    setApplications([]);
    setContactRequests([]);
    setContactMessages([]);
    setSavedJobIds([]);
    setAppliedJobIds([]);
    setShortlistedIds([]);
    setAlerts([]);
    setNeedsOnboarding(false);
    setOnboardingProfile(null);
    setAuthError(null);
  }, []);

  const hydrateSignedInUser = useCallback(async () => {
    setAuthError(null);
    const res = await api.me();
    if (!res.ok || !res.data) {
      setAuthError(res.error || 'Could not load your account from MongoDB.');
      if (currentRouteRef.current !== 'auth') {
        pushPath('auth');
        setRouteState({ route: 'auth' });
      }
      return;
    }

    if (res.data.needsOnboarding || !res.data.user) {
      setUser(null);
      setNeedsOnboarding(true);
      setOnboardingProfile(res.data.clerkProfile || null);
      if (currentRouteRef.current !== 'auth') {
        pushPath('auth');
        setRouteState({ route: 'auth' });
      }
      return;
    }

    const hydratedUser = res.data.user;
    setNeedsOnboarding(false);
    setOnboardingProfile(null);
    setUser(hydratedUser);
    setSavedJobIds(res.data.savedJobIds || []);
    setAppliedJobIds(res.data.appliedJobIds || []);
    setShortlistedIds(res.data.shortlistedIds || []);
    setAlerts(res.data.alerts || []);
    if (res.data.applications) setApplications(res.data.applications);

    await refreshRoleData(hydratedUser.role);

    if (currentRouteRef.current === 'auth') {
      const nextPending = authRedirectRef.current?.pendingAction;
      setAuthRedirect(null);
      const dest = getDashboardRoute(hydratedUser.role);
      pushPath(dest);
      setRouteState({ route: dest });
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify(`Welcome, ${hydratedUser.name}!`);

      if (nextPending === 'post-job' && (hydratedUser.role === 'employer' || hydratedUser.role === 'admin')) {
        window.setTimeout(() => setModal({ type: 'post-job' }), 80);
      } else if (nextPending === 'post-cv' && hydratedUser.role === 'candidate') {
        window.setTimeout(() => setModal({ type: 'post-cv' }), 80);
      }
    }
  }, [notify, refreshRoleData]);

  const handleClerkState = useCallback(
    (state: {
      isLoaded: boolean;
      isSignedIn: boolean;
      getToken: () => Promise<string | null>;
      signOut: () => Promise<void>;
    }) => {
      clerkSignOutRef.current = state.signOut;
      if (!state.isLoaded) return;
      setClerkReady(true);
      setIsClerkSignedIn(state.isSignedIn);

      if (state.isSignedIn && !lastHydratedRef.current) {
        lastHydratedRef.current = true;
        void hydrateSignedInUser();
      } else if (!state.isSignedIn && lastHydratedRef.current) {
        lastHydratedRef.current = false;
        clearSessionState();
        void refreshBootstrap();
      }
    },
    [clearSessionState, hydrateSignedInUser, refreshBootstrap],
  );

  useEffect(() => {
    // Normalize legacy /#/route URLs on root path without interfering with Clerk's hash routes on /auth.
    if (window.location.pathname === '/' && window.location.hash.startsWith('#/')) {
      const hashPath = window.location.hash.replace(/^#\/?/, '').trim();
      if (hashPath.startsWith('jobs/') || KNOWN_APP_ROUTES.has(hashPath)) {
        const parsed = parseLocation();
        pushPath(parsed.route, parsed.jobId, true);
        setRouteState(parsed);
      }
    }
    const onPopState = () => setRouteState(parseLocation());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const redirectToAuth = (ctx: AuthRedirectContext) => {
    setAuthRedirect(ctx);
    pushPath('auth');
    setRouteState({ route: 'auth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Enforce role gates on direct URL navigation once Clerk session check completes
  useEffect(() => {
    if (!clerkReady) return;
    const guard = PROTECTED_ROUTES[routeState.route];
    if (!guard) return;
    if (isClerkSignedIn && !user && !authError) return;
    if (!user || user.role !== guard.role) {
      setAuthRedirect({
        mode: guard.mode,
        role: guard.role,
        message: guard.message,
      });
      pushPath('auth', undefined, true);
      setRouteState({ route: 'auth' });
    }
  }, [routeState.route, user, clerkReady, isClerkSignedIn, authError]);

  const navigate = (
    target: PageRoute,
    opts?: { jobId?: string; filters?: Partial<JobFilters>; scrollTo?: string },
  ) => {
    const guard = PROTECTED_ROUTES[target];
    if (guard && (!user || user.role !== guard.role)) {
      redirectToAuth({
        mode: guard.mode,
        role: guard.role,
        message: guard.message,
      });
      return;
    }

    if (opts?.filters) {
      setFilters({ ...DEFAULT_FILTERS, ...opts.filters });
    } else if (target === 'jobs' && routeState.route !== 'jobs' && routeState.route !== 'job-detail') {
      setFilters(DEFAULT_FILTERS);
    }

    if (target !== 'auth') {
      setAuthRedirect(null);
    }

    pushPath(target, opts?.jobId);
    setRouteState({ route: target, jobId: opts?.jobId });

    if (opts?.scrollTo) {
      window.setTimeout(() => {
        document.getElementById(opts.scrollTo!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleRequestPostJob = () => {
    if (user && (user.role === 'employer' || user.role === 'admin')) {
      setModal({ type: 'post-job' });
      return;
    }
    notify('Please sign up or sign in as an Employer before posting a job.');
    redirectToAuth({
      mode: 'register',
      role: 'employer',
      pendingAction: 'post-job',
      message: 'Please sign up or sign in as an Employer before posting a job.',
    });
  };

  const handleRequestPostCv = (editingProfileId?: string) => {
    if (user && user.role === 'candidate') {
      setModal({ type: 'post-cv', editingProfileId });
      return;
    }
    notify('Please sign up or sign in as a Candidate before posting your CV.');
    redirectToAuth({
      mode: 'register',
      role: 'candidate',
      pendingAction: 'post-cv',
      message: 'Please sign up or sign in as a Candidate before posting your CV.',
    });
  };

  const handleCompleteOnboarding = async (data: {
    name: string;
    role: 'candidate' | 'employer';
    companyName?: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await api.onboard(data);
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || 'Could not complete your account setup.' };
    }

    const createdUser = res.data.user;
    setNeedsOnboarding(false);
    setOnboardingProfile(null);
    setAuthError(null);
    setUser(createdUser);
    setSavedJobIds(res.data.savedJobIds || []);
    setAppliedJobIds(res.data.appliedJobIds || []);
    setShortlistedIds(res.data.shortlistedIds || []);
    setAlerts(res.data.alerts || []);
    if (res.data.applications) setApplications(res.data.applications);

    const nextPending = authRedirectRef.current?.pendingAction;
    setAuthRedirect(null);

    await refreshRoleData(createdUser.role);

    const dest = getDashboardRoute(createdUser.role);
    pushPath(dest);
    setRouteState({ route: dest });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    notify(`Welcome, ${createdUser.name}! Your ${createdUser.role} dashboard is ready.`);

    if (nextPending === 'post-job' && (createdUser.role === 'employer' || createdUser.role === 'admin')) {
      window.setTimeout(() => setModal({ type: 'post-job' }), 80);
    } else if (nextPending === 'post-cv' && createdUser.role === 'candidate') {
      window.setTimeout(() => setModal({ type: 'post-cv' }), 80);
    }

    return { ok: true };
  };

  const handleLogout = async () => {
    lastHydratedRef.current = false;
    setTokenProvider(null);
    clearSessionState();
    setAuthRedirect(null);
    if (clerkSignOutRef.current) {
      try {
        await clerkSignOutRef.current();
      } catch {
        // ignore Clerk signOut error
      }
    }
    pushPath('home');
    setRouteState({ route: 'home' });
    void refreshBootstrap();
    notify('You have been signed out.');
  };

  const handleSelectPayment = (planTitle: string) => {
    notify(`Ready to complete payment for ${planTitle}. Add your payment link to launch checkout.`);
  };

  const handleToggleSaveJob = async (jobId: string) => {
    if (!user) {
      notify('Please sign in to save jobs to your account.');
      redirectToAuth({
        mode: 'login',
        role: 'candidate',
        message: 'Sign in or create a Candidate account to save jobs.',
      });
      return;
    }
    const res = await api.toggleSavedJob(jobId);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update saved job.');
      return;
    }
    setSavedJobIds(res.data.savedJobIds);
    notify(res.data.saved ? 'Job saved to your account.' : 'Removed from saved jobs.');
  };

  const handleApplyJob = async (
    jobId: string,
    applicantName: string,
    email: string,
    meta?: { phone?: string; cvFileName?: string; coverNote?: string },
  ) => {
    const res = await api.applyJob({
      jobId,
      applicantName,
      applicantEmail: email,
      phone: meta?.phone,
      cvFileName: meta?.cvFileName,
      coverNote: meta?.coverNote,
    });
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not submit application.');
      return;
    }
    setAppliedJobIds((prev) => (prev.includes(jobId) ? prev : [...prev, jobId]));
    setApplications((prev) => [res.data!.application, ...prev]);
    notify(`Application sent! Thank you, ${applicantName}.`);
  };

  const handleToggleShortlist = async (profileId: string) => {
    if (!user) {
      notify('Please sign in to shortlist candidates.');
      redirectToAuth({
        mode: 'login',
        role: 'employer',
        message: 'Sign in as an Employer to shortlist candidate profiles.',
      });
      return;
    }
    const res = await api.toggleShortlist(profileId);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update shortlist.');
      return;
    }
    setShortlistedIds(res.data.shortlistedIds);
    notify(res.data.shortlisted ? 'Candidate added to shortlist.' : 'Candidate removed from shortlist.');
  };

  const handleCreateAlert = async (data: Omit<JobAlert, 'id' | 'createdAt'>) => {
    const res = await api.createAlert(data);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not save job alert.');
      return;
    }
    setAlerts((prev) => [res.data!.alert, ...prev]);
    notify(`${data.frequency} job alert activated for ${data.email}.`);
  };

  const handleDeleteAlert = async (alertId: string) => {
    const res = await api.deleteAlert(alertId);
    if (!res.ok) {
      notify(res.error || 'Could not remove alert.');
      return;
    }
    setAlerts((prev) => prev.filter((a) => a.id !== alertId));
    notify('Job alert removed.');
  };

  const handleRequestContact = async (profileId: string, message?: string): Promise<boolean> => {
    if (!user || user.role !== 'employer') {
      notify('Only signed-in Employers can request candidate contact details.');
      return false;
    }
    const res = await api.createContactRequest(profileId, message);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not send contact request.');
      return false;
    }
    notify(`Contact request sent to Admin for Profile ${res.data.contactRequest.profileCode}.`);
    return true;
  };

  const handleUpdateContactRequestStatus = async (
    requestId: string,
    status: ContactRequestStatus,
  ) => {
    const res = await api.updateAdminContactRequest(requestId, status);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update contact request.');
      return;
    }
    setContactRequests((prev) =>
      prev.map((r) => (r.id === requestId ? res.data!.contactRequest : r)),
    );
    notify(`Contact request marked as ${status}.`);
  };

  const handleDeleteContactRequest = async (requestId: string) => {
    const res = await api.deleteAdminContactRequest(requestId);
    if (!res.ok) {
      notify(res.error || 'Could not delete contact request.');
      return;
    }
    setContactRequests((prev) => prev.filter((r) => r.id !== requestId));
    notify('Contact request deleted.');
  };

  const handleSubmitContactMessage = async (payload: {
    name: string;
    email: string;
    subject: string;
    message: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const res = await api.createContactMessage(payload);
    if (!res.ok || !res.data) {
      return { ok: false, error: res.error || 'Could not send your message.' };
    }
    if (user?.role === 'admin') {
      setContactMessages((prev) => [res.data!.contactMessage, ...prev]);
    }
    return { ok: true };
  };

  const handleUpdateContactMessageStatus = async (
    messageId: string,
    status: ContactMessageStatus,
  ) => {
    const res = await api.updateAdminContactMessage(messageId, status);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update message status.');
      return;
    }
    setContactMessages((prev) =>
      prev.map((m) => (m.id === messageId ? res.data!.contactMessage : m)),
    );
    notify(`Message marked as ${status}.`);
  };

  const handleDeleteContactMessage = async (messageId: string) => {
    const res = await api.deleteAdminContactMessage(messageId);
    if (!res.ok) {
      notify(res.error || 'Could not delete message.');
      return;
    }
    setContactMessages((prev) => prev.filter((m) => m.id !== messageId));
    notify('Message deleted.');
  };

  const handleCreateProfile = async (
    data: Omit<CandidateProfile, 'id' | 'code'>,
    editingProfileId?: string,
  ) => {
    if (!user || user.role !== 'candidate') {
      handleRequestPostCv();
      return;
    }

    if (editingProfileId) {
      const res = await api.updateProfile(editingProfileId, data);
      if (!res.ok || !res.data) {
        notify(res.error || 'Could not update CV profile.');
        return;
      }
      setProfiles((prev) =>
        prev.map((p) => (p.id === editingProfileId ? res.data!.profile : p)),
      );
      notify('Your CV profile has been updated.');
      return;
    }

    const res = await api.createProfile(data);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not publish CV profile.');
      return;
    }
    const created = res.data.profile;
    setProfiles((prev) => [created, ...prev]);
    notify(`Your anonymized profile ${created.code} is now live in the CV Library.`);
    navigate('candidate-dashboard');
  };

  const handleDeleteProfile = async (profileId: string) => {
    const res = await api.deleteProfile(profileId);
    if (!res.ok) {
      notify(res.error || 'Could not delete CV profile.');
      return;
    }
    setProfiles((prev) => prev.filter((p) => p.id !== profileId));
    setShortlistedIds((prev) => prev.filter((id) => id !== profileId));
    notify('CV profile removed.');
  };

  const handleCreateJob = async (data: Omit<Job, 'id' | 'date'>) => {
    if (!user || (user.role !== 'employer' && user.role !== 'admin')) {
      handleRequestPostJob();
      return;
    }

    const res = await api.createJob(data);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not publish job listing.');
      return;
    }
    const { job: created, needsApproval } = res.data;
    setJobs((prev) => [created, ...prev]);
    notify(
      needsApproval
        ? `Job "${created.title}" submitted for Admin approval.`
        : `Job vacancy "${created.title}" published live!`,
    );
    navigate(user.role === 'admin' ? 'admin-dashboard' : 'employer-dashboard');
  };

  const handleUpdateJobStatus = async (jobId: string, status: JobStatus) => {
    const res = await api.updateJob(jobId, { status });
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update job status.');
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? res.data!.job : j)));
    notify(`Job status updated to ${status}.`);
  };

  const handleToggleJobFeatured = async (jobId: string) => {
    const current = jobs.find((j) => j.id === jobId);
    if (!current) return;
    const res = await api.updateJob(jobId, { isFeatured: !current.isFeatured });
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update featured placement.');
      return;
    }
    setJobs((prev) => prev.map((j) => (j.id === jobId ? res.data!.job : j)));
    notify('Job featured placement updated.');
  };

  const handleDeleteJob = async (jobId: string) => {
    const res = await api.deleteJob(jobId);
    if (!res.ok) {
      notify(res.error || 'Could not delete job listing.');
      return;
    }
    setJobs((prev) => prev.filter((j) => j.id !== jobId));
    setSavedJobIds((prev) => prev.filter((id) => id !== jobId));
    notify('Job listing deleted.');
  };

  const handleUpdateApplicationStatus = async (appId: string, status: ApplicationStatus) => {
    const res = await api.updateApplicationStatus(appId, status);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update application status.');
      return;
    }
    setApplications((prev) =>
      prev.map((a) => (a.id === appId ? res.data!.application : a)),
    );
    notify(`Application moved to ${status}.`);
  };

  const handleUpdateUserProfile = async (patch: Partial<UserAccount>) => {
    if (!user) return;
    const res = await api.updateMe(patch);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not save account profile.');
      return;
    }
    const updated = res.data.user;
    setUser(updated);
    setAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    notify('Account profile saved.');
  };

  const handleUpdateAccountRole = async (accountId: string, role: UserRole) => {
    const res = await api.updateAdminUser(accountId, { role });
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not change user role.');
      return;
    }
    const updated = res.data.user;
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? updated : a)));
    notify(`Account role changed to ${role}.`);
  };

  const handleToggleAccountStatus = async (accountId: string) => {
    const target = accounts.find((a) => a.id === accountId);
    if (!target) return;
    const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
    const res = await api.updateAdminUser(accountId, { status: nextStatus });
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not update account status.');
      return;
    }
    const updated = res.data.user;
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? updated : a)));
    notify('Account status updated.');
  };

  const handleDeleteAccount = async (accountId: string) => {
    const res = await api.deleteAdminUser(accountId);
    if (!res.ok) {
      notify(res.error || 'Could not delete user account.');
      return;
    }
    setAccounts((prev) => prev.filter((a) => a.id !== accountId));
    notify('User account removed.');
  };

  const handleUpdateSettings = async (patch: Partial<PlatformSettings>) => {
    const res = await api.updateSettings(patch);
    if (!res.ok || !res.data) {
      notify(res.error || 'Could not save platform settings.');
      return;
    }
    setPlatformSettings(res.data.settings);
    notify('Platform settings saved.');
  };

  const activeJob =
    routeState.route === 'job-detail'
      ? jobs.find((j) => j.id === routeState.jobId) || jobs[0]
      : undefined;

  const bannerText = platformSettings.announcement.trim();

  return (
    <>
      {clerkConfigured && <ClerkSessionBridge onStateChange={handleClerkState} />}
      <Layout
        route={routeState.route}
        navigate={navigate}
        user={user}
        onLogout={handleLogout}
        openModal={setModal}
        onPostJob={handleRequestPostJob}
        onPostCv={() => handleRequestPostCv()}
        announcement={bannerText}
        savedJobsCount={savedJobIds.length}
        appliedJobsCount={appliedJobIds.length}
        cookieDismissed={cookieDismissed}
        onDismissCookie={() => {
          setCookieDismissed(true);
          try {
            localStorage.setItem('ghj_cookie_ok', 'true');
          } catch {
            /* ignore */
          }
        }}
        onNotify={notify}
      >
        {routeState.route === 'home' && (
          <HomePage
            jobs={jobs}
            profiles={profiles}
            companies={COMPANIES}
            savedJobIds={savedJobIds}
            onToggleSave={handleToggleSaveJob}
            onSelectPlan={handleSelectPayment}
            onPostJob={handleRequestPostJob}
            navigate={navigate}
            openModal={setModal}
          />
        )}

        {routeState.route === 'jobs' && (
          <JobsPage
            jobs={jobs}
            companies={COMPANIES}
            filters={filters}
            onUpdateFilters={setFilters}
            navigate={navigate}
            savedJobIds={savedJobIds}
            onToggleSave={handleToggleSaveJob}
          />
        )}

        {routeState.route === 'job-detail' && activeJob && (
          <JobDetailPage
            job={activeJob}
            company={COMPANIES.find((c) => c.id === activeJob.companyId)}
            relatedJobs={jobs.filter(
              (j) =>
                j.id !== activeJob.id &&
                (!j.status || j.status === 'active') &&
                (j.category === activeJob.category || j.region === activeJob.region),
            )}
            isSaved={savedJobIds.includes(activeJob.id)}
            isApplied={appliedJobIds.includes(activeJob.id)}
            onToggleSave={handleToggleSaveJob}
            onApply={handleApplyJob}
            navigate={navigate}
            user={user}
            onNotify={notify}
          />
        )}

        {routeState.route === 'employers' && (
          <EmployersPage
            companies={COMPANIES}
            onSelectPayment={handleSelectPayment}
            onPostJob={handleRequestPostJob}
            navigate={navigate}
            openModal={setModal}
          />
        )}

        {routeState.route === 'cvs' && (
          <CvLibraryPage
            user={user}
            profiles={profiles}
            totalProfilesCount={totalProfilesCount}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onPostCv={() => handleRequestPostCv()}
            onRequestEmployerAuth={() =>
              redirectToAuth({
                mode: 'login',
                role: 'employer',
                message: 'Sign in or create an Employer account to view Candidate Profiles.',
              })
            }
            openModal={setModal}
            navigate={navigate}
          />
        )}

        {routeState.route === 'auth' && (
          <AuthPage
            redirectContext={authRedirect}
            platformSettings={platformSettings}
            clerkConfigured={clerkConfigured}
            dbConnected={dbConnected}
            isClerkSignedIn={isClerkSignedIn}
            needsOnboarding={needsOnboarding}
            onboardingProfile={onboardingProfile}
            authError={authError}
            onCompleteOnboarding={handleCompleteOnboarding}
            onSignOut={handleLogout}
            onBackHome={() => navigate('home')}
          />
        )}

        {routeState.route === 'candidate-dashboard' && user?.role === 'candidate' && (
          <CandidateDashboard
            user={user}
            jobs={jobs}
            profiles={profiles}
            applications={applications}
            savedJobIds={savedJobIds}
            alerts={alerts}
            onToggleSave={handleToggleSaveJob}
            onDeleteAlert={handleDeleteAlert}
            onDeleteProfile={handleDeleteProfile}
            onUpdateProfile={handleUpdateUserProfile}
            onPostCv={(editingProfileId) => handleRequestPostCv(editingProfileId)}
            onLogout={handleLogout}
            navigate={navigate}
            openModal={setModal}
          />
        )}

        {routeState.route === 'employer-dashboard' && user?.role === 'employer' && (
          <EmployerDashboard
            user={user}
            jobs={jobs}
            profiles={profiles}
            applications={applications}
            shortlistedIds={shortlistedIds}
            onToggleShortlist={handleToggleShortlist}
            onPostJob={handleRequestPostJob}
            onUpdateJobStatus={handleUpdateJobStatus}
            onDeleteJob={handleDeleteJob}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            onUpdateProfile={handleUpdateUserProfile}
            onLogout={handleLogout}
            navigate={navigate}
            openModal={setModal}
          />
        )}

        {routeState.route === 'admin-dashboard' && user?.role === 'admin' && (
          <AdminDashboard
            user={user}
            accounts={accounts}
            jobs={jobs}
            profiles={profiles}
            applications={applications}
            contactRequests={contactRequests}
            contactMessages={contactMessages}
            platformSettings={platformSettings}
            onUpdateAccountRole={handleUpdateAccountRole}
            onToggleAccountStatus={handleToggleAccountStatus}
            onDeleteAccount={handleDeleteAccount}
            onUpdateJobStatus={handleUpdateJobStatus}
            onToggleJobFeatured={handleToggleJobFeatured}
            onDeleteJob={handleDeleteJob}
            onDeleteProfile={handleDeleteProfile}
            onUpdateApplicationStatus={handleUpdateApplicationStatus}
            onUpdateContactRequestStatus={handleUpdateContactRequestStatus}
            onDeleteContactRequest={handleDeleteContactRequest}
            onUpdateContactMessageStatus={handleUpdateContactMessageStatus}
            onDeleteContactMessage={handleDeleteContactMessage}
            onUpdateSettings={handleUpdateSettings}
            onPostJob={handleRequestPostJob}
            onLogout={handleLogout}
            navigate={navigate}
            openModal={setModal}
          />
        )}

        {(routeState.route === 'about' ||
          routeState.route === 'faq' ||
          routeState.route === 'contact' ||
          routeState.route === 'sitemap') && (
          <InfoPages
            page={routeState.route}
            navigate={navigate}
            onNotify={notify}
            onSubmitContactMessage={handleSubmitContactMessage}
          />
        )}
      </Layout>

      <Modals
        modal={modal}
        onClose={() => setModal(null)}
        onCreateAlert={handleCreateAlert}
        onCreateProfile={handleCreateProfile}
        onCreateJob={handleCreateJob}
        onRequestContact={handleRequestContact}
        profiles={profiles}
        shortlistedIds={shortlistedIds}
        onToggleShortlist={handleToggleShortlist}
        onNotify={notify}
        user={user}
      />

      {/* Transient Confirmation Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] bg-[#1e2028] text-white text-[13px] font-medium px-5 py-2.5 rounded-xl shadow-xl flex items-center gap-2 border border-white/10 animate-modal-in whitespace-nowrap max-w-[92vw]"
        >
          <CheckCircle2 className="w-4 h-4 text-[#a78bfa] shrink-0" />
          <span className="truncate">{toast}</span>
        </div>
      )}
    </>
  );
}
