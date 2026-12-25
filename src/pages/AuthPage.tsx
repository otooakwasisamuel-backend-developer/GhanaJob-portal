import React, { useEffect, useState } from 'react';
import { SignIn, SignUp } from '@clerk/react';
import { AlertCircle, Briefcase, Building2, ShieldCheck, User } from 'lucide-react';
import type { AuthRedirectContext, PlatformSettings, UserRole } from '../types';
import { GhanaJobLogo } from '../components/BrandAssets';

interface AuthPageProps {
  redirectContext: AuthRedirectContext | null;
  platformSettings: PlatformSettings;
  clerkConfigured: boolean;
  dbConnected: boolean;
  isClerkSignedIn: boolean;
  needsOnboarding: boolean;
  onboardingProfile: { name: string; email: string } | null;
  authError: string | null;
  onCompleteOnboarding: (data: {
    name: string;
    role: 'candidate' | 'employer';
    companyName?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  onSignOut: () => void;
  onBackHome: () => void;
}

const ROLE_OPTIONS: {
  role: UserRole;
  title: string;
  desc: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  {
    role: 'candidate',
    title: 'Candidate',
    desc: 'Post your CV, track applications & save jobs',
    icon: User,
  },
  {
    role: 'employer',
    title: 'Employer',
    desc: 'Post jobs, manage applicants & shortlist CVs',
    icon: Building2,
  },
  {
    role: 'admin',
    title: 'Admin',
    desc: 'Manage users, moderate jobs & platform settings',
    icon: ShieldCheck,
  },
];

const SIGNUP_ROLE_OPTIONS = ROLE_OPTIONS.filter(
  (opt): opt is typeof opt & { role: 'candidate' | 'employer' } =>
    opt.role === 'candidate' || opt.role === 'employer',
);

const CLERK_APPEARANCE = {
  variables: {
    colorPrimary: '#8e63f6',
    colorText: '#1e2028',
    colorTextSecondary: '#6e7483',
    colorBackground: '#ffffff',
    colorInputBackground: '#ffffff',
    colorInputText: '#1e2028',
    borderRadius: '0.75rem',
    fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif',
  },
  elements: {
    rootBox: 'w-full max-w-full',
    cardBox: 'w-full max-w-full shadow-none border-0 bg-transparent',
    card: 'w-full max-w-full shadow-none border-0 bg-transparent p-0',
    alert: 'w-full max-w-full box-border break-words',
    alertText: 'min-w-0 break-words whitespace-normal',
    headerTitle: 'hidden',
    headerSubtitle: 'hidden',
    footer: 'hidden',
    formButtonPrimary:
      'bg-[#8e63f6] hover:bg-[#7546e8] text-white font-bold shadow-md shadow-[#8e63f6]/20 rounded-xl h-11 normal-case text-[14px]',
    formFieldInput:
      'h-[44px] rounded-xl border border-slate-200 focus:border-[#8e63f6] focus:ring-2 focus:ring-[#8e63f6]/15 text-[13.5px]',
    formFieldLabel: 'text-[12.5px] font-semibold text-[#3c414f]',
    socialButtonsBlockButton:
      'rounded-xl border border-slate-200 hover:bg-slate-50 h-11 text-[13.5px] font-medium text-[#1e2028]',
    dividerLine: 'bg-slate-200',
    dividerText: 'text-[#8c93a0] text-[12px]',
  },
};

export const AuthPage: React.FC<AuthPageProps> = ({
  redirectContext,
  platformSettings,
  clerkConfigured,
  dbConnected,
  isClerkSignedIn,
  needsOnboarding,
  onboardingProfile,
  authError,
  onCompleteOnboarding,
  onSignOut,
  onBackHome,
}) => {
  const [mode, setMode] = useState<'login' | 'register'>(() => {
    const hash = window.location.hash.toLowerCase();
    if (hash.includes('verify-email') || hash.includes('verify')) return 'register';
    return redirectContext?.mode || 'login';
  });
  const [role, setRole] = useState<'candidate' | 'employer'>(
    redirectContext?.role === 'employer' ? 'employer' : 'candidate',
  );
  const [name, setName] = useState(onboardingProfile?.name || '');
  const [companyName, setCompanyName] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (redirectContext?.mode) setMode(redirectContext.mode);
    if (redirectContext?.role === 'employer' || redirectContext?.role === 'candidate') {
      setRole(redirectContext.role);
    }
    setError('');
  }, [redirectContext]);

  useEffect(() => {
    if (onboardingProfile?.name && !name) {
      setName(onboardingProfile.name);
    }
  }, [onboardingProfile, name]);

  const handleOnboardingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!platformSettings.allowPublicSignup) {
      setError('New public sign-ups are currently paused by an administrator.');
      return;
    }
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (role === 'employer' && !companyName.trim()) {
      setError('Please enter your company or organization name.');
      return;
    }

    setSubmitting(true);
    const res = await onCompleteOnboarding({
      name: name.trim(),
      role,
      companyName: role === 'employer' ? companyName.trim() : undefined,
    });
    setSubmitting(false);
    if (!res.ok) setError(res.error || 'Could not finish setting up your account.');
  };

  return (
    <div className="bg-[#faf5f2] min-h-[calc(100vh-74px)] py-10 sm:py-16">
      <div className="max-w-[1060px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        {/* Left Informational Panel */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#9775fa] via-[#8659f5] to-[#6a3ae0] rounded-3xl p-8 sm:p-10 text-white flex flex-col justify-between shadow-xl shadow-[#8e63f6]/20 relative overflow-hidden">
          <div className="absolute -right-14 -top-14 w-48 h-48 rounded-full bg-white/10 pointer-events-none" />
          <div className="absolute -left-10 -bottom-16 w-52 h-52 rounded-full bg-white/10 pointer-events-none" />

          <div className="relative z-10 space-y-6">
            <button
              type="button"
              onClick={onBackHome}
              className="bg-white rounded-xl px-3.5 py-2 inline-flex cursor-pointer shadow-sm"
            >
              <GhanaJobLogo />
            </button>

            <div>
              <p className="text-[14px] text-white/90 leading-relaxed">
                Sign up or sign in right here to unlock your personalized dashboard and manage your hiring or job search in one place.
              </p>
            </div>

            <div className="space-y-3 pt-2">
              {ROLE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                return (
                  <div
                    key={opt.role}
                    className="flex items-start gap-3.5 rounded-2xl bg-white/12 border border-white/15 p-3.5 backdrop-blur-xs"
                  >
                    <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                      <Icon className="w-4.5 h-4.5 text-white" />
                    </div>
                    <div>
                      <p className="font-display font-bold text-[14px]">{opt.title} Dashboard</p>
                      <p className="text-[12px] text-white/80 leading-snug">{opt.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-7 min-w-0 bg-white rounded-3xl border border-slate-100 soft-float-shadow p-6 sm:p-10 flex flex-col justify-center overflow-hidden">
          {!clerkConfigured ? (
            <div className="space-y-4">
              <div className="flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3.5 text-[13.5px] text-amber-900">
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <div className="space-y-1.5">
                  <p className="font-bold">Clerk Authentication Keys Needed</p>
                  <p className="leading-snug">
                    Add your <code className="font-mono font-semibold">VITE_CLERK_PUBLISHABLE_KEY</code> and{' '}
                    <code className="font-mono font-semibold">CLERK_SECRET_KEY</code> in Settings &rarr; Secrets to enable sign-up and sign-in.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onBackHome}
                className="px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                Back to Homepage
              </button>
            </div>
          ) : isClerkSignedIn && needsOnboarding ? (
            /* One-time role selection after Clerk Sign-Up */
            <div>
              <div className="mb-6">
                <h2 className="font-display text-[26px] font-extrabold text-[#1e2028] tracking-tight">
                  Complete Your Account Setup
                </h2>
                <p className="text-[13.5px] text-[#6e7483] mt-1">
                  Signed in as <strong>{onboardingProfile?.email || 'your Clerk account'}</strong>. Choose your account type to open your dashboard.
                </p>
              </div>

              {!dbConnected && (
                <div className="mb-4 flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span>MongoDB is currently unavailable. Please verify your database connection and try again.</span>
                </div>
              )}

              {(error || authError) && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] text-rose-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error || authError}</span>
                </div>
              )}

              <form onSubmit={handleOnboardingSubmit} className="space-y-4">
                <div>
                  <label className="block text-[12px] font-bold uppercase tracking-wider text-[#6e7483] mb-2">
                    Select Account Role *
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    {SIGNUP_ROLE_OPTIONS.map((opt) => {
                      const Icon = opt.icon;
                      const active = role === opt.role;
                      return (
                        <button
                          key={opt.role}
                          type="button"
                          onClick={() => {
                            setRole(opt.role);
                            setError('');
                          }}
                          className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                            active
                              ? 'border-[#8e63f6] bg-[#f3efff] text-[#8e63f6] ring-1 ring-[#8e63f6]/30'
                              : 'border-slate-200 bg-white text-[#6e7483] hover:border-[#8e63f6]/50'
                          }`}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-[12.5px] font-bold">{opt.title}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-[12.5px] font-semibold text-[#3c414f] mb-1.5">
                    Full Name *
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#949cb0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ama Serwaa"
                      className="w-full h-[44px] rounded-xl border border-slate-200 pl-10 pr-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6] focus:ring-2 focus:ring-[#8e63f6]/15"
                    />
                  </div>
                </div>

                {role === 'employer' && (
                  <div>
                    <label className="block text-[12.5px] font-semibold text-[#3c414f] mb-1.5">
                      Company Name *
                    </label>
                    <div className="relative">
                      <Briefcase className="w-4 h-4 text-[#949cb0] absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        placeholder="Accra Holdings Ltd"
                        className="w-full h-[44px] rounded-xl border border-slate-200 pl-10 pr-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6] focus:ring-2 focus:ring-[#8e63f6]/15"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] disabled:opacity-60 text-white text-[14px] font-bold shadow-md shadow-[#8e63f6]/25 transition-colors cursor-pointer mt-2"
                >
                  {submitting
                    ? 'Setting up...'
                    : `Continue as ${role === 'employer' ? 'Employer' : 'Candidate'}`}
                </button>
              </form>

              <p className="text-[12.5px] text-center text-[#6e7483] mt-5">
                Wrong account?{' '}
                <button
                  type="button"
                  onClick={onSignOut}
                  className="text-[#8e63f6] font-bold hover:underline cursor-pointer"
                >
                  Sign out
                </button>
              </p>
            </div>
          ) : (
            /* Clerk Sign In / Sign Up Widgets */
            <div>
              {!dbConnected && (
                <div className="mb-5 flex items-start gap-2.5 rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-[13px] text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <span className="leading-snug">
                    MongoDB is not connected yet. Add your <code className="font-mono font-semibold">MONGODB_URI</code> connection string in Settings &rarr; Secrets to finish account setup.
                  </span>
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="mb-4 flex items-start gap-2 rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-[12.5px] text-rose-700"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <div className="mb-5">
                <h2 className="font-display text-[26px] font-extrabold text-[#1e2028] tracking-tight">
                  {mode === 'login' ? 'Sign In to Your Account' : 'Create Your Account'}
                </h2>
                <p className="text-[13.5px] text-[#6e7483] mt-1">
                  {mode === 'login'
                    ? 'Enter your credentials to open your Candidate, Employer, or Admin dashboard.'
                    : 'Register below to get started as a Candidate or Employer.'}
                </p>
              </div>

              {/* Segmented Toggle */}
              <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#f4f2f8] rounded-xl mb-5">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                  }}
                  className={`py-2.5 rounded-lg text-[13.5px] font-bold transition-all cursor-pointer ${
                    mode === 'login'
                      ? 'bg-white text-[#8e63f6] shadow-sm'
                      : 'text-[#6e7483] hover:text-[#1e2028]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                  }}
                  className={`py-2.5 rounded-lg text-[13.5px] font-bold transition-all cursor-pointer ${
                    mode === 'register'
                      ? 'bg-white text-[#8e63f6] shadow-sm'
                      : 'text-[#6e7483] hover:text-[#1e2028]'
                  }`}
                >
                  Sign Up
                </button>
              </div>

              {mode === 'login' ? (
                <SignIn routing="hash" appearance={CLERK_APPEARANCE} />
              ) : (
                <SignUp routing="hash" appearance={CLERK_APPEARANCE} />
              )}

              <p className="text-[12.5px] text-center text-[#6e7483] mt-5">
                {mode === 'login' ? (
                  <>
                    Don&apos;t have an account yet?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('register')}
                      className="text-[#8e63f6] font-bold hover:underline cursor-pointer"
                    >
                      Create one now
                    </button>
                  </>
                ) : (
                  <>
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => setMode('login')}
                      className="text-[#8e63f6] font-bold hover:underline cursor-pointer"
                    >
                      Sign in here
                    </button>
                  </>
                )}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
