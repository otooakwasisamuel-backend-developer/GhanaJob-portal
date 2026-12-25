import React from 'react';
import { LogOut } from 'lucide-react';
import type { UserAccount } from '../types';
import { getRoleLabel } from '../utils/auth';

export interface DashboardTabItem {
  id: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
}

interface DashboardShellProps {
  user: UserAccount;
  title: string;
  subtitle: string;
  accentBadgeClass: string;
  tabs: DashboardTabItem[];
  activeTab: string;
  onSelectTab: (id: string) => void;
  onLogout: () => void;
  headerAction?: React.ReactNode;
  children: React.ReactNode;
}

export const DashboardShell: React.FC<DashboardShellProps> = ({
  user,
  title,
  subtitle,
  accentBadgeClass,
  tabs,
  activeTab,
  onSelectTab,
  onLogout,
  headerAction,
  children,
}) => {
  return (
    <div className="bg-[#faf5f2]/70 min-h-[calc(100vh-74px)] py-8 sm:py-10">
      <div className="max-w-[1260px] mx-auto px-4 sm:px-6">
        {/* Top Dashboard Header Bar */}
        <div className="bg-white rounded-3xl border border-slate-100 soft-float-shadow p-6 sm:p-7 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-4 min-w-0">
            <div className="w-13 h-13 rounded-2xl bg-[#f3efff] text-[#8e63f6] font-display font-extrabold text-[20px] flex items-center justify-center shrink-0 uppercase">
              {user.name.slice(0, 2)}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2.5 mb-1">
                <h1 className="font-display text-[22px] sm:text-[26px] font-extrabold text-[#1e2028] tracking-tight truncate">
                  {title}
                </h1>
                <span className={`px-2.5 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${accentBadgeClass}`}>
                  {getRoleLabel(user.role)}
                </span>
              </div>
              <p className="text-[13.5px] text-[#6e7483] truncate">{subtitle}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {headerAction}
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:border-rose-300 hover:text-rose-600 text-[13px] font-semibold text-[#6e7483] transition-colors cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>

        {/* Main Grid: Sidebar + Content */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Desktop Sidebar / Mobile Horizontal Pills */}
          <aside className="lg:col-span-3">
            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-2.5 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => onSelectTab(tab.id)}
                    className={`flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-[13.5px] font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#8e63f6] text-white shadow-sm shadow-[#8e63f6]/20'
                        : 'text-[#4b5162] hover:bg-[#f3efff] hover:text-[#8e63f6]'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{tab.label}</span>
                    </span>
                    {typeof tab.badge === 'number' && (
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-slate-100 text-[#6e7483]'
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Tab Content */}
          <div className="lg:col-span-9 space-y-6">{children}</div>
        </div>
      </div>
    </div>
  );
};

export const KpiCard: React.FC<{
  label: string;
  value: string | number;
  hint?: string;
  icon: React.FC<{ className?: string }>;
  tone?: 'violet' | 'blue' | 'emerald' | 'amber';
}> = ({ label, value, hint, icon: Icon, tone = 'violet' }) => {
  const toneMap = {
    violet: 'bg-[#f3efff] text-[#8e63f6]',
    blue: 'bg-[#eff6ff] text-[#3b82f6]',
    emerald: 'bg-[#ecfdf5] text-[#059669]',
    amber: 'bg-[#fffbeb] text-[#d97706]',
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-5 flex items-start justify-between gap-3">
      <div>
        <p className="text-[12.5px] font-medium text-[#6e7483] mb-1">{label}</p>
        <p className="font-display text-[28px] font-extrabold text-[#1e2028] tabular-nums leading-none">
          {value}
        </p>
        {hint && <p className="text-[11.5px] text-[#8c93a0] mt-2">{hint}</p>}
      </div>
      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${toneMap[tone]}`}>
        <Icon className="w-5 h-5" />
      </div>
    </div>
  );
};
