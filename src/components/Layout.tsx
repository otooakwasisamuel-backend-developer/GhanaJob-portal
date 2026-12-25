import React, { useState } from 'react';
import {
  ArrowUp,
  Bookmark,
  Briefcase,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import type { ActiveModal, JobFilters, PageRoute, UserAccount } from '../types';
import { getDashboardRoute, getRoleLabel } from '../utils/auth';
import { GhanaJobLogo } from './BrandAssets';

interface LayoutProps {
  route: PageRoute;
  navigate: (route: PageRoute, opts?: { jobId?: string; filters?: Partial<JobFilters>; scrollTo?: string }) => void;
  user: UserAccount | null;
  onLogout: () => void;
  openModal: (modal: ActiveModal) => void;
  onPostJob: () => void;
  onPostCv: () => void;
  announcement?: string;
  savedJobsCount: number;
  appliedJobsCount: number;
  cookieDismissed: boolean;
  onDismissCookie: () => void;
  onNotify: (msg: string) => void;
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({
  route,
  navigate,
  user,
  onLogout,
  onPostJob,
  onPostCv,
  announcement,
  savedJobsCount,
  appliedJobsCount,
  cookieDismissed,
  onDismissCookie,
  onNotify,
  children,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const navItems: { label: string; target: PageRoute }[] = [
    { label: 'Home', target: 'home' },
    { label: 'Browse Jobs', target: 'jobs' },
    { label: 'Employers', target: 'employers' },
    { label: 'Candidates', target: 'cvs' },
  ];

  const isNavActive = (target: PageRoute) => {
    if (target === 'jobs' && (route === 'jobs' || route === 'job-detail')) return true;
    return route === target;
  };

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#1e2028]">
      {announcement && announcement.trim().length > 0 && (
        <div className="bg-[#1e2028] text-white text-[12.5px] font-medium px-4 py-2 text-center">
          {announcement}
        </div>
      )}
      {/* Clean Single-Row White Header matching the uploaded layout */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 h-[74px] flex items-center justify-between gap-6">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('home')}
            className="cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8e63f6] rounded-lg px-1"
            aria-label="GhanaJob Home"
          >
            <GhanaJobLogo />
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-[#3c414f]">
            {navItems.map((item) => {
              const active = isNavActive(item.target);
              return (
                <button
                  key={item.target}
                  type="button"
                  onClick={() => navigate(item.target)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active ? 'text-[#8e63f6] font-semibold' : 'hover:text-[#8e63f6]'
                  }`}
                >
                  {item.label}
                  {active && (
                    <span className="absolute left-0 right-0 -bottom-[2px] h-[2px] rounded-full bg-[#8e63f6]" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Actions */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            {user ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate(getDashboardRoute(user.role))}
                  className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#8e63f6]/30 bg-[#f6f3ff] hover:bg-[#ede7ff] text-[#6d3de8] text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((v) => !v)}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold shadow-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <User className="w-4 h-4" />
                    <span className="max-w-[110px] truncate">{user.name}</span>
                  </button>

                  {userMenuOpen && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                      <div className="absolute right-0 mt-2 w-60 bg-white text-[#1e2028] rounded-xl shadow-xl border border-slate-100 py-2 z-20 text-[13px]">
                        <div className="px-4 py-2 border-b border-slate-100">
                          <p className="font-semibold truncate">{user.name}</p>
                          <p className="text-[11.5px] text-[#6e7483]">
                            {getRoleLabel(user.role)}
                            {user.role === 'employer' && user.companyName ? ` · ${user.companyName}` : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setUserMenuOpen(false);
                            navigate(getDashboardRoute(user.role));
                          }}
                          className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center gap-2 cursor-pointer font-semibold text-[#6d3de8]"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5" />
                          <span>{getRoleLabel(user.role)} Dashboard</span>
                        </button>
                        {user.role === 'candidate' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                navigate('candidate-dashboard');
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center justify-between cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <Bookmark className="w-3.5 h-3.5 text-[#8e63f6]" /> Saved Jobs
                              </span>
                              <span className="text-xs font-semibold tabular-nums text-[#6e7483]">
                                {savedJobsCount}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                navigate('candidate-dashboard');
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center justify-between cursor-pointer"
                            >
                              <span className="flex items-center gap-2">
                                <Briefcase className="w-3.5 h-3.5 text-[#8e63f6]" /> Applied Jobs
                              </span>
                              <span className="text-xs font-semibold tabular-nums text-[#6e7483]">
                                {appliedJobsCount}
                              </span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                onPostCv();
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center gap-2 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#8e63f6]" />
                              <span>Post / Update CV</span>
                            </button>
                          </>
                        )}
                        {user.role === 'employer' && (
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              onPostJob();
                            }}
                            className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center gap-2 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5 text-[#8e63f6]" />
                            <span>Post a Job Offer</span>
                          </button>
                        )}
                        {user.role === 'admin' && (
                          <>
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                onPostJob();
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center gap-2 cursor-pointer"
                            >
                              <FileText className="w-3.5 h-3.5 text-[#8e63f6]" />
                              <span>Post a Job Offer</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setUserMenuOpen(false);
                                navigate('admin-dashboard');
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-[#f6f3ff] flex items-center gap-2 cursor-pointer"
                            >
                              <ShieldCheck className="w-3.5 h-3.5 text-[#8e63f6]" />
                              <span>Admin Panel</span>
                            </button>
                          </>
                        )}
                        <div className="border-t border-slate-100 mt-1 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setUserMenuOpen(false);
                              onLogout();
                            }}
                            className="w-full px-4 py-2 text-left text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer font-medium"
                          >
                            <LogOut className="w-3.5 h-3.5" /> Sign Out
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate('auth')}
                className="px-5 py-2.5 rounded-lg bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold shadow-sm shadow-[#8e63f6]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign in
              </button>
            )}

            {/* Hamburger Menu Button */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-lg text-[#1e2028] hover:bg-slate-100 transition-colors cursor-pointer lg:hidden"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-100 px-4 py-3 space-y-1 shadow-lg">
            {navItems.map((item) => (
              <button
                key={item.target}
                type="button"
                onClick={() => {
                  navigate(item.target);
                  setMobileMenuOpen(false);
                }}
                className={`block w-full text-left py-2.5 px-3 text-[14px] rounded-lg transition-colors ${
                  isNavActive(item.target)
                    ? 'bg-[#f3efff] text-[#8e63f6] font-semibold'
                    : 'text-[#3c414f] hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            {user && (
              <button
                type="button"
                onClick={() => {
                  navigate(getDashboardRoute(user.role));
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left py-2.5 px-3 text-[14px] font-semibold text-[#6d3de8] bg-[#f6f3ff] rounded-lg"
              >
                {getRoleLabel(user.role)} Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                navigate('about');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 px-3 text-[14px] text-[#3c414f] hover:bg-slate-50 rounded-lg"
            >
              About Us
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('contact');
                setMobileMenuOpen(false);
              }}
              className="block w-full text-left py-2.5 px-3 text-[14px] text-[#3c414f] hover:bg-slate-50 rounded-lg"
            >
              Contact
            </button>
          </div>
        )}
      </header>

      {/* Page Body */}
      <main className="flex-1">{children}</main>

      {/* Clean Modern 4-Column White Footer */}
      <footer className="bg-white border-t border-slate-100 pt-14 pb-8 mt-auto">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12">
            {/* Brand Column */}
            <div className="md:col-span-6 space-y-4">
              <button
                type="button"
                onClick={() => navigate('home')}
                className="cursor-pointer"
                aria-label="GhanaJob"
              >
                <GhanaJobLogo />
              </button>
              <p className="text-[13.5px] leading-relaxed text-[#6e7483] max-w-[300px]">
                GhanaJob connects talented professionals across Ghana and Africa with verified employers, transparent salaries, and effortless hiring tools.
              </p>
            </div>

            {/* Company Column */}
            <div className="md:col-span-2">
              <h3 className="font-display text-[15px] font-bold text-[#1e2028] mb-4">Company</h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#6e7483]">
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#8e63f6] cursor-pointer">
                    About us
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('jobs')} className="hover:text-[#8e63f6] cursor-pointer">
                    Browse Jobs
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('contact')} className="hover:text-[#8e63f6] cursor-pointer">
                    Contact
                  </button>
                </li>
              </ul>
            </div>

            {/* Product Column */}
            <div className="md:col-span-2">
              <h3 className="font-display text-[15px] font-bold text-[#1e2028] mb-4">Product</h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#6e7483]">
                <li>
                  <button type="button" onClick={() => navigate('employers')} className="hover:text-[#8e63f6] cursor-pointer">
                    For Employers
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('employers', { scrollTo: 'pricing-section' })} className="hover:text-[#8e63f6] cursor-pointer">
                    Pricing
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('cvs')} className="hover:text-[#8e63f6] cursor-pointer">
                    CV Library
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('faq')} className="hover:text-[#8e63f6] cursor-pointer">
                    FAQ
                  </button>
                </li>
              </ul>
            </div>

            {/* Support Column */}
            <div className="md:col-span-2">
              <h3 className="font-display text-[15px] font-bold text-[#1e2028] mb-4">Support</h3>
              <ul className="space-y-2.5 text-[13.5px] text-[#6e7483]">
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#8e63f6] cursor-pointer">
                    Privacy
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('faq')} className="hover:text-[#8e63f6] cursor-pointer">
                    Help
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('about')} className="hover:text-[#8e63f6] cursor-pointer">
                    Terms
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => navigate('contact')} className="hover:text-[#8e63f6] cursor-pointer">
                    Advisors
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Copyright & Circular Social Icons */}
          <div className="border-t border-slate-100 pt-7 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[13px] text-[#6e7483]">
              Copyright ©2026 <span className="font-semibold text-[#8e63f6]">GhanaJob</span>. All Rights Reserved.
            </p>

            <div className="flex items-center gap-2.5">
              {[
                { label: 'Facebook', letter: 'f' },
                { label: 'Twitter', letter: 't' },
                { label: 'Instagram', letter: 'ig' },
                { label: 'LinkedIn', letter: 'in' },
              ].map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => onNotify(`Opening GhanaJob on ${s.label}`)}
                  aria-label={s.label}
                  className="w-8 h-8 rounded-full border border-slate-200 text-[#6e7483] hover:border-[#8e63f6] hover:text-[#8e63f6] text-[11px] font-bold flex items-center justify-center transition-colors cursor-pointer"
                >
                  {s.letter}
                </button>
              ))}

              <button
                type="button"
                onClick={scrollToTop}
                aria-label="Scroll to top"
                className="ml-2 w-9 h-9 rounded-full bg-[#f3efff] hover:bg-[#8e63f6] text-[#8e63f6] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowUp className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </footer>

      {/* Subtle Cookie Consent Toast */}
      {!cookieDismissed && (
        <div className="fixed bottom-4 left-4 z-30 bg-white border border-slate-200 shadow-lg rounded-xl px-4 py-2.5 flex items-center gap-3 text-[12px] text-[#6e7483] max-w-[92vw]">
          <span>We use cookies to improve your job search experience.</span>
          <button
            type="button"
            onClick={onDismissCookie}
            className="px-3 py-1 rounded-lg bg-[#8e63f6] text-white text-[11.5px] font-semibold hover:bg-[#7546e8] cursor-pointer shrink-0"
          >
            Got it
          </button>
        </div>
      )}
    </div>
  );
};
