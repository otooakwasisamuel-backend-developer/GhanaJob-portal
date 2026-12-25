import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  CheckCircle2,
  FileText,
  LayoutDashboard,
  Mail,
  PauseCircle,
  PhoneCall,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  ActiveModal,
  ApplicationStatus,
  CandidateProfile,
  ContactMessage,
  ContactMessageStatus,
  ContactRequest,
  ContactRequestStatus,
  Job,
  JobApplication,
  JobStatus,
  PageRoute,
  PlatformSettings,
  UserAccount,
  UserRole,
} from '../types';
import { DashboardShell, KpiCard } from '../components/DashboardShell';
import { getRoleLabel } from '../utils/auth';

interface AdminDashboardProps {
  user: UserAccount;
  accounts: UserAccount[];
  jobs: Job[];
  profiles: CandidateProfile[];
  applications: JobApplication[];
  contactRequests: ContactRequest[];
  contactMessages: ContactMessage[];
  platformSettings: PlatformSettings;
  onUpdateAccountRole: (accountId: string, role: UserRole) => void;
  onToggleAccountStatus: (accountId: string) => void;
  onDeleteAccount: (accountId: string) => void;
  onUpdateJobStatus: (jobId: string, status: JobStatus) => void;
  onToggleJobFeatured: (jobId: string) => void;
  onDeleteJob: (jobId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  onUpdateContactRequestStatus: (requestId: string, status: ContactRequestStatus) => void;
  onDeleteContactRequest: (requestId: string) => void;
  onUpdateContactMessageStatus: (messageId: string, status: ContactMessageStatus) => void;
  onDeleteContactMessage: (messageId: string) => void;
  onUpdateSettings: (patch: Partial<PlatformSettings>) => void;
  onPostJob: () => void;
  onLogout: () => void;
  navigate: (route: PageRoute, opts?: { jobId?: string }) => void;
  openModal: (modal: ActiveModal) => void;
}

const ROLE_BADGE: Record<UserRole, string> = {
  candidate: 'bg-[#ede9fe] text-[#6d28d9]',
  employer: 'bg-blue-50 text-blue-700',
  admin: 'bg-rose-50 text-rose-700',
};

const JOB_STATUS_STYLE: Record<JobStatus, string> = {
  active: 'bg-emerald-50 text-emerald-700',
  paused: 'bg-amber-50 text-amber-700',
  pending: 'bg-blue-50 text-blue-700',
  closed: 'bg-slate-100 text-slate-600',
};

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  user,
  accounts,
  jobs,
  profiles,
  applications,
  contactRequests,
  contactMessages,
  platformSettings,
  onUpdateAccountRole,
  onToggleAccountStatus,
  onDeleteAccount,
  onUpdateJobStatus,
  onToggleJobFeatured,
  onDeleteJob,
  onDeleteProfile,
  onUpdateApplicationStatus,
  onUpdateContactRequestStatus,
  onDeleteContactRequest,
  onUpdateContactMessageStatus,
  onDeleteContactMessage,
  onUpdateSettings,
  onPostJob,
  onLogout,
  navigate,
  openModal,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | UserRole>('all');
  const [jobSearch, setJobSearch] = useState('');
  const [announcementDraft, setAnnouncementDraft] = useState(platformSettings.announcement);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return accounts.filter((a) => {
      if (roleFilter !== 'all' && a.role !== roleFilter) return false;
      if (q && !`${a.name} ${a.email} ${a.companyName || ''}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [accounts, userSearch, roleFilter]);

  const filteredJobs = useMemo(() => {
    const q = jobSearch.trim().toLowerCase();
    return jobs.filter((j) =>
      q ? `${j.title} ${j.companyName} ${j.region}`.toLowerCase().includes(q) : true,
    );
  }, [jobs, jobSearch]);

  const counts = useMemo(
    () => ({
      candidates: accounts.filter((a) => a.role === 'candidate').length,
      employers: accounts.filter((a) => a.role === 'employer').length,
      admins: accounts.filter((a) => a.role === 'admin').length,
      pendingJobs: jobs.filter((j) => j.status === 'pending').length,
      pendingRequests: contactRequests.filter((r) => r.status === 'Pending').length,
      newMessages: contactMessages.filter((m) => m.status === 'New').length,
    }),
    [accounts, jobs, contactRequests, contactMessages],
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, badge: accounts.length },
    { id: 'jobs', label: 'Jobs Moderation', icon: Briefcase, badge: jobs.length },
    { id: 'cvs', label: 'CV Library', icon: FileText, badge: profiles.length },
    { id: 'contact-requests', label: 'Contact Requests', icon: PhoneCall, badge: contactRequests.length },
    { id: 'messages', label: 'Messages', icon: Mail, badge: contactMessages.length },
    { id: 'applications', label: 'Applications', icon: CheckCircle2, badge: applications.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <DashboardShell
      user={user}
      title="Admin Control Center"
      subtitle={`Platform governance · Signed in as ${user.email}`}
      accentBadgeClass="bg-rose-50 text-rose-700"
      tabs={tabs}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
      headerAction={
        <button
          type="button"
          onClick={onPostJob}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Post a Job
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard
              label="Total Users"
              value={accounts.length}
              hint={`${counts.candidates} Candidates · ${counts.employers} Employers · ${counts.admins} Admins`}
              icon={Users}
              tone="violet"
            />
            <KpiCard
              label="Job Listings"
              value={jobs.length}
              hint={counts.pendingJobs > 0 ? `${counts.pendingJobs} pending approval` : 'All reviewed'}
              icon={Briefcase}
              tone="blue"
            />
            <KpiCard label="CV Profiles" value={profiles.length} hint="Active talent records" icon={FileText} tone="emerald" />
            <KpiCard
              label="Contact Requests"
              value={contactRequests.length}
              hint={counts.pendingRequests > 0 ? `${counts.pendingRequests} pending review` : 'All caught up'}
              icon={PhoneCall}
              tone="amber"
            />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">Recent Accounts</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  Manage users
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {accounts.slice(0, 5).map((acc) => (
                  <div key={acc.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-semibold text-[13.5px] text-[#1e2028] truncate">{acc.name}</p>
                      <p className="text-[12px] text-[#8c93a0] truncate">{acc.email}</p>
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md shrink-0 ${ROLE_BADGE[acc.role]}`}>
                      {getRoleLabel(acc.role)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">Moderation Queue</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  Open jobs
                </button>
              </div>
              <div className="divide-y divide-slate-100">
                {jobs.slice(0, 5).map((j) => {
                  const st = j.status || 'active';
                  return (
                    <div key={j.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[13.5px] text-[#1e2028] truncate">{j.title}</p>
                        <p className="text-[12px] text-[#8c93a0] truncate">{j.companyName}</p>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md capitalize shrink-0 ${JOB_STATUS_STYLE[st]}`}>
                        {st}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Registered Users</h2>
              <p className="text-[13px] text-[#6e7483]">Manage Candidate, Employer, and Admin accounts.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-[#949cb0] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="h-[38px] rounded-xl border border-slate-200 pl-9 pr-3 text-[13px] focus:outline-none focus:border-[#8e63f6]"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value as 'all' | UserRole)}
                className="h-[38px] rounded-xl border border-slate-200 px-3 text-[13px] bg-white cursor-pointer"
              >
                <option value="all">All Roles</option>
                <option value="candidate">Candidates</option>
                <option value="employer">Employers</option>
                <option value="admin">Admins</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead className="border-b border-slate-100 text-[12px] text-[#8c93a0] uppercase tracking-wider">
                <tr>
                  <th className="py-3 pr-4">User</th>
                  <th className="py-3 px-4">Role</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 pl-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredUsers.map((acc) => {
                  const isSelf = acc.id === user.id;
                  return (
                    <tr key={acc.id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#1e2028]">
                          {acc.name} {isSelf && <span className="text-[11px] text-[#8e63f6]">(You)</span>}
                        </p>
                        <p className="text-[12px] text-[#8c93a0]">{acc.email}{acc.companyName ? ` · ${acc.companyName}` : ''}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          value={acc.role}
                          disabled={isSelf}
                          onChange={(e) => onUpdateAccountRole(acc.id, e.target.value as UserRole)}
                          className="h-[34px] rounded-lg border border-slate-200 px-2 text-[12.5px] font-medium bg-white disabled:opacity-60 cursor-pointer"
                        >
                          <option value="candidate">Candidate</option>
                          <option value="employer">Employer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md capitalize ${
                            acc.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
                          }`}
                        >
                          {acc.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4">
                        <div className="flex items-center justify-end gap-2">
                          {!isSelf && (
                            <>
                              <button
                                type="button"
                                onClick={() => onToggleAccountStatus(acc.id)}
                                className="px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#8e63f6] text-[12px] font-semibold text-[#4b5162] cursor-pointer"
                              >
                                {acc.status === 'active' ? 'Suspend' : 'Activate'}
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteAccount(acc.id)}
                                className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                                aria-label="Delete user"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* JOBS MODERATION */}
      {activeTab === 'jobs' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Jobs Moderation</h2>
              <p className="text-[13px] text-[#6e7483]">Approve, feature, pause, or remove any job listing.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <Search className="w-4 h-4 text-[#949cb0] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={jobSearch}
                  onChange={(e) => setJobSearch(e.target.value)}
                  placeholder="Search jobs..."
                  className="h-[38px] rounded-xl border border-slate-200 pl-9 pr-3 text-[13px] focus:outline-none focus:border-[#8e63f6]"
                />
              </div>
              <button
                type="button"
                onClick={onPostJob}
                className="inline-flex items-center gap-1.5 h-[38px] px-4 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold shadow-sm cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-4 h-4" />
                Post a Job
              </button>
            </div>
          </div>

          <div className="space-y-3">
            {filteredJobs.map((job) => {
              const st = job.status || 'active';
              return (
                <div key={job.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-0.5">
                      <button
                        type="button"
                        onClick={() => navigate('job-detail', { jobId: job.id })}
                        className="font-semibold text-[14.5px] text-[#1e2028] hover:text-[#8e63f6] text-left cursor-pointer"
                      >
                        {job.title}
                      </button>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-md capitalize ${JOB_STATUS_STYLE[st]}`}>
                        {st}
                      </span>
                      {job.isFeatured && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-700">
                          Featured
                        </span>
                      )}
                    </div>
                    <p className="text-[12px] text-[#8c93a0]">{job.companyName} · {job.region} · {job.date}</p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {st !== 'active' && (
                      <button
                        type="button"
                        onClick={() => onUpdateJobStatus(job.id, 'active')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-50 text-emerald-700 text-[12px] font-semibold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                      </button>
                    )}
                    {st === 'active' && (
                      <button
                        type="button"
                        onClick={() => onUpdateJobStatus(job.id, 'paused')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-slate-200 text-[#4b5162] text-[12px] font-semibold cursor-pointer"
                      >
                        <PauseCircle className="w-3.5 h-3.5 text-amber-600" /> Pause
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onToggleJobFeatured(job.id)}
                      className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border text-[12px] font-semibold cursor-pointer ${
                        job.isFeatured ? 'border-amber-300 bg-amber-50 text-amber-700' : 'border-slate-200 text-[#6e7483]'
                      }`}
                    >
                      <Star className="w-3.5 h-3.5" fill={job.isFeatured ? 'currentColor' : 'none'} />
                      Feature
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteJob(job.id)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete job"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* CV LIBRARY */}
      {activeTab === 'cvs' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028]">CV Library Moderation</h2>
          <div className="space-y-3">
            {profiles.map((p) => (
              <div key={p.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="font-semibold text-[15px] text-[#1e2028]">Profile {p.code}</p>
                  <p className="text-[12.5px] text-[#6e7483]">
                    {p.preferredCategory} · {p.experience} · {p.region}
                    {p.ownerName ? ` · Submitted by ${p.ownerName}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openModal({ type: 'cv-detail', profileId: p.id })}
                    className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#8e63f6] text-[12px] font-semibold cursor-pointer"
                  >
                    Inspect
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteProfile(p.id)}
                    className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete CV"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* CONTACT REQUESTS */}
      {activeTab === 'contact-requests' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">
                Candidate Contact Detail Requests
              </h2>
              <p className="text-[13px] text-[#6e7483]">
                Requests submitted by Employers to unlock candidate contact details.
              </p>
            </div>
            {counts.pendingRequests > 0 && (
              <span className="text-[12px] font-bold bg-[#f3efff] text-[#8e63f6] px-3 py-1 rounded-lg">
                {counts.pendingRequests} Pending
              </span>
            )}
          </div>

          {contactRequests.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center text-[13.5px] text-[#6e7483]">
              No employer contact detail requests yet.
            </div>
          ) : (
            <div className="space-y-3">
              {contactRequests.map((req) => (
                <div
                  key={req.id}
                  className="p-4 rounded-2xl border border-slate-100 hover:border-[#8e63f6]/35 flex flex-col lg:flex-row lg:items-center justify-between gap-4 transition-colors"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[15px] text-[#1e2028]">
                        Profile {req.profileCode}
                      </p>
                      <span className="text-[11.5px] font-semibold bg-[#f3efff] text-[#8e63f6] px-2 py-0.5 rounded-md">
                        {req.profileCategory}
                      </span>
                    </div>
                    <p className="text-[13px] text-[#4b5162]">
                      Requested by <strong>{req.employerName}</strong>
                      {req.companyName ? ` · ${req.companyName}` : ''} ({req.employerEmail})
                    </p>
                    {req.message && (
                      <p className="text-[12.5px] text-[#6e7483] italic">
                        &ldquo;{req.message}&rdquo;
                      </p>
                    )}
                    <p className="text-[11.5px] text-[#8c93a0]">
                      {new Date(req.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'cv-detail', profileId: req.profileId })}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 hover:border-[#8e63f6] text-[12px] font-semibold cursor-pointer"
                    >
                      View Profile
                    </button>
                    <select
                      value={req.status}
                      onChange={(e) =>
                        onUpdateContactRequestStatus(req.id, e.target.value as ContactRequestStatus)
                      }
                      className="h-[34px] rounded-lg border border-slate-200 px-2.5 text-[12.5px] bg-white cursor-pointer"
                    >
                      {(['Pending', 'Approved', 'Contacted', 'Declined'] as ContactRequestStatus[]).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteContactRequest(req.id)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete request"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* CONTACT MESSAGES */}
      {activeTab === 'messages' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">
                Contact Page Messages
              </h2>
              <p className="text-[13px] text-[#6e7483]">
                Inquiries submitted through the /contact page and stored in MongoDB.
              </p>
            </div>
            {counts.newMessages > 0 && (
              <span className="text-[12px] font-bold bg-[#f3efff] text-[#8e63f6] px-3 py-1 rounded-lg">
                {counts.newMessages} New
              </span>
            )}
          </div>

          {contactMessages.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center text-[13.5px] text-[#6e7483]">
              No messages from the contact page yet.
            </div>
          ) : (
            <div className="space-y-3">
              {contactMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="p-4 rounded-2xl border border-slate-100 hover:border-[#8e63f6]/35 flex flex-col lg:flex-row lg:items-start justify-between gap-4 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-semibold text-[15px] text-[#1e2028]">{msg.name}</p>
                      <span className="text-[11.5px] font-semibold bg-[#f3efff] text-[#8e63f6] px-2 py-0.5 rounded-md">
                        {msg.subject}
                      </span>
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md ${
                          msg.status === 'New'
                            ? 'bg-blue-50 text-blue-700'
                            : msg.status === 'Replied'
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-[12.5px] text-[#6e7483]">{msg.email}</p>
                    <p className="text-[13.5px] text-[#3c414f] whitespace-pre-wrap break-words pt-1">
                      {msg.message}
                    </p>
                    <p className="text-[11.5px] text-[#8c93a0]">
                      {new Date(msg.createdAt).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={msg.status}
                      onChange={(e) =>
                        onUpdateContactMessageStatus(msg.id, e.target.value as ContactMessageStatus)
                      }
                      aria-label={`Status for message from ${msg.name}`}
                      className="h-[34px] rounded-lg border border-slate-200 px-2.5 text-[12.5px] bg-white cursor-pointer"
                    >
                      {(['New', 'Read', 'Replied', 'Archived'] as ContactMessageStatus[]).map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => onDeleteContactMessage(msg.id)}
                      className="p-1.5 rounded-lg border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete message"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028]">All Job Applications</h2>
          {applications.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center text-[13.5px] text-[#6e7483]">
              No applications submitted yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-slate-100 text-[12px] text-[#8c93a0] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 pr-4">Applicant</th>
                    <th className="py-3 px-4">Job</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 pl-4">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {applications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#1e2028]">{app.applicantName}</p>
                        <p className="text-[11.5px] text-[#8c93a0]">{app.applicantEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#4b5162]">{app.jobTitle}</td>
                      <td className="py-3.5 px-4 text-[#6e7483]">{app.companyName}</td>
                      <td className="py-3.5 pl-4">
                        <select
                          value={app.status}
                          onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                          className="h-[34px] rounded-lg border border-slate-200 px-2.5 text-[12.5px] bg-white cursor-pointer"
                        >
                          {(['Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Rejected'] as ApplicationStatus[]).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-6">
          <div>
            <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Platform Settings</h2>
            <p className="text-[13px] text-[#6e7483]">Configure moderation and site-wide announcements.</p>
          </div>

          <div className="space-y-4">
            <label className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#faf5f2] border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-[14px] text-[#1e2028]">Require admin approval for new job posts</p>
                <p className="text-[12.5px] text-[#6e7483]">Newly submitted employer vacancies enter Pending review before going live.</p>
              </div>
              <input
                type="checkbox"
                checked={platformSettings.requireJobApproval}
                onChange={(e) => onUpdateSettings({ requireJobApproval: e.target.checked })}
                className="w-5 h-5 accent-[#8e63f6] mt-0.5 cursor-pointer"
              />
            </label>

            <label className="flex items-start justify-between gap-4 p-4 rounded-2xl bg-[#faf5f2] border border-slate-100 cursor-pointer">
              <div>
                <p className="font-semibold text-[14px] text-[#1e2028]">Allow public sign-ups</p>
                <p className="text-[12.5px] text-[#6e7483]">When enabled, new Candidates and Employers can register via the Sign-In page.</p>
              </div>
              <input
                type="checkbox"
                checked={platformSettings.allowPublicSignup}
                onChange={(e) => onUpdateSettings({ allowPublicSignup: e.target.checked })}
                className="w-5 h-5 accent-[#8e63f6] mt-0.5 cursor-pointer"
              />
            </label>

            <div className="p-4 rounded-2xl bg-[#faf5f2] border border-slate-100 space-y-2.5">
              <label className="block font-semibold text-[14px] text-[#1e2028]">
                Site-wide Announcement Banner
              </label>
              <input
                type="text"
                value={announcementDraft}
                onChange={(e) => setAnnouncementDraft(e.target.value)}
                placeholder="Optional message shown at the top of the website..."
                className="w-full h-[42px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
              />
              <button
                type="button"
                onClick={() => onUpdateSettings({ announcement: announcementDraft.trim() })}
                className="px-5 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
              >
                Save Announcement
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
